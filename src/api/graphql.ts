import { createServerFn } from "@tanstack/react-start";
import axios from "axios";
import { env } from "@/env";
import { type FetchRepoStargazersParams, fetchRepoStargazersParamsSchema } from "@/schemas";
import type { Stargazer } from "@/types";
import type { FetchRepoStargazersResponse, GraphQLResponse, RateLimitInfo, RepoStargazersData } from "@/types/graphql";

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";
const REPO_LIMIT = 3;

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
      { headers, timeout: 15000 },
    );
    payload = res.data;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Network error calling GitHub GraphQL: ${msg}`);
  }

  if (payload.errors && payload.errors.length > 0) {
    const combined =
      payload.errors
        .map((e) => e.message)
        .filter(Boolean)
        .join("; ") || "Unknown GraphQL error";
    throw new Error(`GitHub GraphQL responded with errors: ${combined}`);
  }

  const resData = payload.data;

  // Extract rate limit info
  const rateLimitData = resData?.rateLimit as RateLimitInfo | undefined;
  const rateLimit: RateLimitInfo | undefined = rateLimitData
    ? { cost: rateLimitData.cost, remaining: rateLimitData.remaining, resetAt: rateLimitData.resetAt }
    : undefined;

  // Check for rate limit exhaustion
  if (rateLimit && rateLimit.remaining < rateLimit.cost) {
    const resetTime = new Date(rateLimit.resetAt).toLocaleTimeString();
    throw new Error(
      `GitHub API rate limit exhausted. Remaining: ${rateLimit.remaining}, Cost: ${rateLimit.cost}. Resets at ${resetTime}.`,
    );
  }

  if (!resData || !resData.repository) return { data: [], nextPageParam: null, rateLimit };

  const edges = resData.repository.stargazers.edges;

  const transformed: Stargazer[] = edges.map((edge) => {
    const u = edge.node;

    // Base stargazer data (available in both modes)
    const base: Stargazer = {
      login: u.login,
      name: u.name ?? u.login,
      avatarUrl: u.avatarUrl,
      starredAt: edge.starredAt,
      followersCount: u.followers.totalCount,
      publicReposCount: u.repositories?.totalCount ?? 0,
    };

    // Deep mode: calculate star counts from repository nodes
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
