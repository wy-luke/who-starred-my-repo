/**
 * GraphQL response and type definitions for GitHub API
 */

export type GraphQLResponse<T> = {
  data?: T | null;
  errors?: Array<{ message?: string }>;
};

export type RepoStargazersData = {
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
