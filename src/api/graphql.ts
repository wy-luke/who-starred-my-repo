import { createServerFn } from "@tanstack/react-start";
import axios from "axios";
import { z } from "zod";
import { env } from "@/env";
import type { Stargazer } from "@/types";

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";

type GraphQLResponse<T> = {
  data?: T | null;
  errors?: Array<{ message?: string }>;
};

const STARGAZERS_QUERY = /* GraphQL */ `
  query RepoStargazers($owner: String!, $name: String!, $first: Int!, $after: String) {
    repository(owner: $owner, name: $name) {
      stargazers(first: $first, after: $after, orderBy: { field: STARRED_AT, direction: DESC }) {
        pageInfo {
          endCursor
          hasNextPage
        }
        edges {
          starredAt
          node {
            login
            name
            avatarUrl(size: 80)
            followers{
              totalCount
            }
            repositories(
              privacy: PUBLIC
              isFork: false
              ownerAffiliations: [OWNER, COLLABORATOR]
              first: 10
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

type RepoStargazersData = {
  repository: {
    stargazers: {
      pageInfo: { endCursor: string | null; hasNextPage: boolean };
      edges: Array<{
        starredAt: string;
        node: {
          login: string;
          name: string | null;
          avatarUrl: string;
          followers: {
            totalCount: number;
          };
          repositories: {
            totalCount: number;
            nodes: Array<{
              stargazerCount: number;
              owner: { login: string };
            }>;
          };
        };
      }>;
    };
  } | null;
};

export type FetchRepoStargazersResponse = {
  data: Stargazer[];
  nextPageParam: string | null;
};

export const repoSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/, "Please input a valid repo name (e.g. facebook/react)");

const fetchRepoStargazersParamsSchema = z.object({
  repo: repoSchema,
  limit: z.number().optional().default(100),
  offset: z.string().nullable().optional(),
});

type FetchRepoStargazersParams = z.infer<typeof fetchRepoStargazersParamsSchema>;

async function fetchRepoStargazers(params: FetchRepoStargazersParams): Promise<FetchRepoStargazersResponse> {
  const parsedParams = fetchRepoStargazersParamsSchema.parse(params);

  const { repo, limit, offset } = parsedParams;
  const [owner, name] = repo.split("/");

  if (import.meta.env.DEV && env.VITE_USE_MOCK) {
    const { generateStargazersMock } = await import("@/mock/mock.stargazers");
    console.log(`Fetching stargazers for ${repo}, return mock data`);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { data: generateStargazersMock(undefined, env.VITE_MOCK_SEED), nextPageParam: null };
  }

  const headers: Record<string, string> = {};
  if (env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  } else {
    console.warn("GITHUB_TOKEN is not set, requests may be rate-limited");
  }

  let payload: GraphQLResponse<RepoStargazersData>;
  try {
    const res = await axios.post<GraphQLResponse<RepoStargazersData>>(
      GITHUB_GRAPHQL_URL,
      {
        operationName: "RepoStargazers",
        query: STARGAZERS_QUERY,
        variables: { owner, name, first: limit, after: offset },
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
  if (!resData || !resData.repository) return { data: [], nextPageParam: null };

  const edges = resData.repository.stargazers.edges;

  const transformed: Stargazer[] = edges.map((edge) => {
    const u = edge.node;
    const repos = u.repositories?.nodes ?? [];

    let ownerStars = 0;
    let collabStars = 0;
    for (const r of repos) {
      const count = r.stargazerCount ?? 0;
      if (r.owner?.login === u.login) ownerStars += count;
      else collabStars += count;
    }

    return {
      login: u.login,
      name: u.name ?? u.login,
      avatarUrl: u.avatarUrl,
      starredAt: edge.starredAt,
      followersCount: u.followers.totalCount,
      starsCount: ownerStars + collabStars,
      ownerStarsCount: ownerStars,
      collabStarsCount: collabStars,
      publicReposCount: u.repositories?.totalCount ?? 0,
    } satisfies Stargazer;
  });

  const pageInfo = resData.repository.stargazers.pageInfo;
  const next = pageInfo.hasNextPage ? pageInfo.endCursor : null;
  return { data: transformed, nextPageParam: next };
}

const fetchAllRepoStargazersParamsSchema = z.object({
  repo: repoSchema,
  countPerFetch: z.number().int().min(1).max(100).optional().default(50),
  timeout: z.number().int().min(100).optional().default(100),
});

/**
 * Fetch all stargazers for a repo.
 */
export const fetchAllRepoStargazers = createServerFn({ method: "POST" })
  .inputValidator(fetchAllRepoStargazersParamsSchema)
  .handler(async ({ data }): Promise<Stargazer[]> => {
    const { repo, countPerFetch, timeout } = data;

    let offset: string | null = null;
    const all: Stargazer[] = [];

    while (true) {
      const res = await fetchRepoStargazers({ repo, limit: countPerFetch, offset });
      all.push(...res.data);
      offset = res.nextPageParam;
      if (!offset) break;
      // 避免触发 GitHub API 速率限制
      await new Promise((resolve) => setTimeout(resolve, timeout));
    }

    return all;
  });
