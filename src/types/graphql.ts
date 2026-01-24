/**
 * GraphQL response and type definitions for GitHub API
 */

import type { Stargazer } from "@/types";

export type RateLimitInfo = {
  cost: number;
  remaining: number;
  resetAt: string;
};

export type FetchRepoStargazersResponse = {
  data: Stargazer[];
  nextPageParam: string | null;
  rateLimit?: RateLimitInfo;
};

export type GraphQLResponse<T> = {
  data?: T | null;
  errors?: Array<{ message?: string }>;
};

export type RepoStargazersDataNormal<T = undefined> = {
  rateLimit?: RateLimitInfo;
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
          repositories: T extends undefined ? { totalCount: number } : { totalCount: number; nodes: T };
        };
      }>;
    };
  } | null;
};

export type RepoStargazersDataDeep = RepoStargazersDataNormal<
  Array<{
    stargazerCount: number;
    owner: { login: string };
  }>
>;

export type RepoStargazersData = RepoStargazersDataDeep | RepoStargazersDataNormal;
