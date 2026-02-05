import { createServerFn } from "@tanstack/react-start";
import axios from "axios";
import { env } from "@/env";
import { type FetchRepoStargazersParams, fetchRepoStargazersParamsSchema } from "@/schemas";
import type { Stargazer } from "@/types";
import type { FetchRepoStargazersResponse, GraphQLResponse, RateLimitInfo, RepoStargazersData } from "@/types/graphql";

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";
const REPO_LIMIT = 3;
const REQUEST_TIMEOUT_MS = 15000;
const DEFAULT_RATE_LIMIT_WAIT_MS = 60000;

let requestQueue: Promise<unknown> = Promise.resolve();

function enqueueRequest<T>(fn: () => Promise<T>): Promise<T> {
  const next = requestQueue.then(fn);
  requestQueue = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

function parseRetryAfter(headers: Record<string, unknown> | undefined): number | null {
  const raw = headers?.["retry-after"];
  if (typeof raw === "number") return raw * 1000;
  if (typeof raw === "string") {
    const seconds = Number.parseInt(raw, 10);
    if (!Number.isNaN(seconds)) return seconds * 1000;
  }
  return null;
}

function parseRateLimitReset(headers: Record<string, unknown> | undefined): number | null {
  const remaining = headers?.["x-ratelimit-remaining"];
  const reset = headers?.["x-ratelimit-reset"];
  if (remaining !== "0") return null;
  if (typeof reset === "string") {
    const seconds = Number.parseInt(reset, 10);
    if (!Number.isNaN(seconds)) return Math.max(0, seconds * 1000 - Date.now());
  }
  return null;
}

function resolveWaitTime(headers: Record<string, unknown> | undefined): number | null {
  return parseRetryAfter(headers) ?? parseRateLimitReset(headers);
}

function formatWaitError(message: string, waitMs: number): Error {
  const seconds = Math.max(1, Math.ceil(waitMs / 1000));
  return new Error(`${message} Please wait ${seconds}s and retry.`);
}

const RATE_LIMIT_FRAGMENT = /* GraphQL */ `
  fragment RateLimitFields on Query {
    rateLimit {
      cost
      remaining
      resetAt
    }
  }
`;

const STARGAZER_FRAGMENTS = /* GraphQL */ `
  fragment PageInfoFields on PageInfo {
    endCursor
    hasNextPage
  }

  fragment StargazerBaseFields on User {
    login
    name
    avatarUrl(size: 80)
    followers {
      totalCount
    }
  }
`;

/** Normal mode: fast query, no repository nodes */
const STARGAZERS_QUERY_NORMAL = /* GraphQL */ `
  ${RATE_LIMIT_FRAGMENT}
  ${STARGAZER_FRAGMENTS}
  query RepoStargazersNormal($owner: String!, $name: String!, $first: Int!, $after: String) {
    ...RateLimitFields
    repository(owner: $owner, name: $name) {
      stargazers(first: $first, after: $after, orderBy: { field: STARRED_AT, direction: DESC }) {
        pageInfo { ...PageInfoFields }
        edges {
          starredAt
          node {
            ...StargazerBaseFields
            repositories(privacy: PUBLIC, isFork: false, ownerAffiliations: [OWNER, COLLABORATOR]) {
              totalCount
            }
          }
        }
      }
    }
  }
`;

/** Deep mode: full query with repository star counts */
const STARGAZERS_QUERY_DEEP = /* GraphQL */ `
  ${RATE_LIMIT_FRAGMENT}
  ${STARGAZER_FRAGMENTS}
  query RepoStargazersDeep($owner: String!, $name: String!, $first: Int!, $after: String, $repoLimit: Int!) {
    ...RateLimitFields
    repository(owner: $owner, name: $name) {
      stargazers(first: $first, after: $after, orderBy: { field: STARRED_AT, direction: DESC }) {
        pageInfo { ...PageInfoFields }
        edges {
          starredAt
          node {
            ...StargazerBaseFields
            repositories(
              privacy: PUBLIC
              isFork: false
              ownerAffiliations: [OWNER, COLLABORATOR]
              first: $repoLimit
              orderBy: { field: STARGAZERS, direction: DESC }
            ) {
              totalCount
              nodes {
                stargazerCount
                owner { login }
              }
            }
          }
        }
      }
    }
  }
`;

async function _fetchRepoStargazers(params: FetchRepoStargazersParams): Promise<FetchRepoStargazersResponse> {
  const parsedParams = fetchRepoStargazersParamsSchema.parse(params);

  const { repo, limit, offset, deepMode = false, userToken } = parsedParams;
  const [owner, name] = repo.split("/");

  if (import.meta.env.DEV && env.VITE_USE_MOCK) {
    const { generateStargazersMock } = await import("@/mock/mock.stargazers");
    console.log(`Fetching stargazers for ${repo}, return mock data`);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { data: generateStargazersMock(undefined, env.VITE_MOCK_SEED), nextPageParam: null };
  }

  const headers: Record<string, string> = {};
  const token = userToken || env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  } else {
    console.warn("No GitHub token provided, requests may be rate-limited");
  }

  return enqueueRequest(async () => {
    const query = deepMode ? STARGAZERS_QUERY_DEEP : STARGAZERS_QUERY_NORMAL;
    const operationName = deepMode ? "RepoStargazersDeep" : "RepoStargazersNormal";

    let payload: GraphQLResponse<RepoStargazersData>;
    try {
      const res = await axios.post<GraphQLResponse<RepoStargazersData>>(
        GITHUB_GRAPHQL_URL,
        {
          operationName,
          query,
          variables: { owner, name, first: limit, after: offset, repoLimit: REPO_LIMIT },
        },
        { headers, timeout: REQUEST_TIMEOUT_MS },
      );
      payload = res.data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const headers = err.response?.headers as Record<string, unknown> | undefined;
        const waitTime = resolveWaitTime(headers) ?? DEFAULT_RATE_LIMIT_WAIT_MS;
        if (status === 403 || status === 429) {
          throw formatWaitError("GitHub API rate limit hit.", waitTime);
        }
        if (status === 401 || status === 404) {
          throw new Error("资源不存在或无权限访问，请检查仓库名与 Token 权限。");
        }
      }
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(`Network error calling GitHub GraphQL: ${msg}`);
    }

    const resData = payload.data;
    const rateLimitData = resData?.rateLimit as RateLimitInfo | undefined;
    const rateLimit: RateLimitInfo | undefined = rateLimitData
      ? { cost: rateLimitData.cost, remaining: rateLimitData.remaining, resetAt: rateLimitData.resetAt }
      : undefined;

    if (payload.errors && payload.errors.length > 0) {
      const combined =
        payload.errors
          .map((e) => e.message)
          .filter(Boolean)
          .join("; ") || "Unknown GraphQL error";
      const lower = combined.toLowerCase();
      if (lower.includes("rate limit")) {
        if (rateLimit?.resetAt) {
          const waitMs = Math.max(0, new Date(rateLimit.resetAt).getTime() - Date.now());
          throw formatWaitError("GitHub API rate limit hit.", waitMs || DEFAULT_RATE_LIMIT_WAIT_MS);
        }
        throw formatWaitError("GitHub API rate limit hit.", DEFAULT_RATE_LIMIT_WAIT_MS);
      }
      throw new Error(`GitHub GraphQL responded with errors: ${combined}`);
    }

    if (rateLimit && rateLimit.remaining < rateLimit.cost) {
      const waitMs = Math.max(0, new Date(rateLimit.resetAt).getTime() - Date.now());
      throw formatWaitError("GitHub API rate limit exhausted.", waitMs || DEFAULT_RATE_LIMIT_WAIT_MS);
    }

    if (!resData || !resData.repository) return { data: [], nextPageParam: null, rateLimit };

    const edges = resData.repository.stargazers.edges;

    const transformed: Stargazer[] = edges.map((edge) => {
      const u = edge.node;

      const base: Stargazer = {
        login: u.login,
        name: u.name ?? u.login,
        avatarUrl: u.avatarUrl,
        starredAt: edge.starredAt,
        followersCount: u.followers.totalCount,
        publicReposCount: u.repositories?.totalCount ?? 0,
      };

      if (deepMode && "nodes" in u.repositories) {
        const repos = u.repositories.nodes ?? [];
        let ownerStars = 0;
        let collabStars = 0;
        for (const r of repos) {
          const count = r.stargazerCount ?? 0;
          if (r.owner?.login === u.login) ownerStars += count;
          else collabStars += count;
        }
        base.starsCount = ownerStars + collabStars;
        base.ownerStarsCount = ownerStars;
        base.collabStarsCount = collabStars;
      }

      return base;
    });

    const pageInfo = resData.repository.stargazers.pageInfo;
    const next = pageInfo.hasNextPage ? pageInfo.endCursor : null;
    return { data: transformed, nextPageParam: next, rateLimit };
  });
}

/**
 * Fetch a single page of stargazers for a repo.
 * Use with useInfiniteQuery for progressive loading.
 */
export const fetchRepoStargazers = createServerFn({ method: "POST" })
  .inputValidator(fetchRepoStargazersParamsSchema)
  .handler(async ({ data }): Promise<FetchRepoStargazersResponse> => {
    return _fetchRepoStargazers(data);
  });
