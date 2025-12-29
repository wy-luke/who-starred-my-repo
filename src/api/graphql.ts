import axios from "axios";
import { z } from "zod";
import { env } from "@/env";
import { generateStargazersMock } from "@/mock/mock.stargazers";
import type { Stargazer } from "@/types";

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";

export const repoSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/, "Please input a valid repo name (e.g. facebook/react)");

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

export async function fetchRepoStargazers(
  repo: string,
  limit = 100,
  offset: string | null,
): Promise<FetchRepoStargazersResponse> {
  const normalized = repoSchema.parse(repo);
  const [owner, name] = normalized.split("/");

  if (env.VITE_USE_MOCK) {
    console.log(`Fetching stargazers for ${normalized}, return mock data`);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { data: generateStargazersMock(undefined, env.VITE_MOCK_SEED), nextPageParam: null };
  }

  const headers: Record<string, string> = {};
  if (env.VITE_GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${env.VITE_GITHUB_TOKEN}`;
  } else {
    console.warn("VITE_GITHUB_TOKEN is not set, requests may be rate-limited");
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

  const data = payload.data;
  if (!data || !data.repository) return { data: [], nextPageParam: null };

  const edges = data.repository.stargazers.edges;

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

  const pageInfo = data.repository.stargazers.pageInfo;
  const next = pageInfo.hasNextPage ? pageInfo.endCursor : null;
  return { data: transformed, nextPageParam: next };
}

export async function fetchAllRepoStargazers(repo: string): Promise<Stargazer[]> {
  let offset: string | null = null;
  const all: Stargazer[] = [];
  while (true) {
    const res = await fetchRepoStargazers(repo, 50, offset);
    all.push(...res.data);
    offset = res.nextPageParam;
    if (!offset) break;

    // 避免触发 GitHub API 速率限制
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return all;
}
