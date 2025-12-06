import axios from "axios";
import { z } from "zod";
import { env } from "@/env";
import type { Stargazer } from "@/types";

const STARGAZERS_QUERY = `#graphql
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
  const repoSchema = z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/, "Please input a valid repo name (e.g. facebook/react)");

  const normalized = repoSchema.parse(repo);
  const [owner, name] = normalized.split("/");

  const res = await axios.post<{ data: RepoStargazersData | null }>(
    "https://api.github.com/graphql",
    { query: STARGAZERS_QUERY, variables: { owner, name, first: limit, after: offset } },
    { headers: { Authorization: `Bearer ${env.VITE_GITHUB_TOKEN}` } },
  );

  const data = res.data.data;
  if (!data || !data.repository) return { data: [], nextPageParam: null };

  const all: Stargazer[] = [];
  for (const edge of data.repository.stargazers.edges) {
    const u = edge.node;
    all.push({
      login: u.login,
      name: u.name ?? u.login,
      avatarUrl: u.avatarUrl,
      starredAt: edge.starredAt,
    });
  }
  return {
    data: all,
    nextPageParam: data.repository.stargazers.pageInfo.hasNextPage
      ? data.repository.stargazers.pageInfo.endCursor
      : null,
  };
}
