import { beforeEach, describe, expect, it, vi } from "vitest";

const postMock = vi.fn();

vi.mock("axios", () => ({
  default: {
    post: postMock,
  },
}));

vi.mock("@/env", () => ({
  env: {
    VITE_USE_MOCK: false,
    VITE_GITHUB_TOKEN: "token",
    VITE_MOCK_SEED: undefined,
  },
}));

vi.mock("@/mock/mock.stargazers", () => ({
  generateStargazersMock: vi.fn(() => []),
}));

describe("repoSchema", () => {
  it("validates and normalizes owner/name", async () => {
    const { repoSchema } = await import("@/api/graphql");
    expect(repoSchema.parse(" foo/bar ")).toBe("foo/bar");
    expect(repoSchema.safeParse("foo").success).toBe(false);
  });
});

describe("fetchRepoStargazers", () => {
  beforeEach(() => {
    postMock.mockReset();
  });

  it("transforms GraphQL edges to Stargazer[]", async () => {
    postMock.mockResolvedValueOnce({
      data: {
        data: {
          repository: {
            stargazers: {
              pageInfo: { endCursor: "CURSOR_1", hasNextPage: true },
              edges: [
                {
                  starredAt: "2020-01-01T00:00:00Z",
                  node: {
                    login: "alice",
                    name: null,
                    avatarUrl: "https://example.com/a.png",
                    followers: { totalCount: 12 },
                    repositories: {
                      totalCount: 3,
                      nodes: [
                        { stargazerCount: 10, owner: { login: "alice" } },
                        { stargazerCount: 5, owner: { login: "someone" } },
                      ],
                    },
                  },
                },
              ],
            },
          },
        },
      },
    });

    const { fetchRepoStargazers } = await import("@/api/graphql");
    const res = await fetchRepoStargazers("owner/name", 100, null);

    expect(res.nextPageParam).toBe("CURSOR_1");
    expect(res.data).toEqual([
      {
        login: "alice",
        name: "alice",
        avatarUrl: "https://example.com/a.png",
        starredAt: "2020-01-01T00:00:00Z",
        followersCount: 12,
        starsCount: 15,
        ownerStarsCount: 10,
        collabStarsCount: 5,
        publicReposCount: 3,
      },
    ]);
  });

  it("throws on GraphQL errors", async () => {
    postMock.mockResolvedValueOnce({
      data: {
        errors: [{ message: "bad" }],
      },
    });

    const { fetchRepoStargazers } = await import("@/api/graphql");
    await expect(fetchRepoStargazers("owner/name", 100, null)).rejects.toThrow(
      "GitHub GraphQL responded with errors: bad",
    );
  });

  it("throws on network errors", async () => {
    postMock.mockRejectedValueOnce(new Error("timeout"));

    const { fetchRepoStargazers } = await import("@/api/graphql");
    await expect(fetchRepoStargazers("owner/name", 100, null)).rejects.toThrow(
      "Network error calling GitHub GraphQL: timeout",
    );
  });
});

describe("fetchAllRepoStargazers", () => {
  beforeEach(() => {
    postMock.mockReset();
  });

  it("paginates until next cursor is null", async () => {
    vi.useFakeTimers();
    postMock
      .mockResolvedValueOnce({
        data: {
          data: {
            repository: {
              stargazers: {
                pageInfo: { endCursor: "CURSOR_1", hasNextPage: true },
                edges: [
                  {
                    starredAt: "2020-01-01T00:00:00Z",
                    node: {
                      login: "a",
                      name: "a",
                      avatarUrl: "x",
                      followers: { totalCount: 1 },
                      repositories: { totalCount: 0, nodes: [] },
                    },
                  },
                ],
              },
            },
          },
        },
      })
      .mockResolvedValueOnce({
        data: {
          data: {
            repository: {
              stargazers: {
                pageInfo: { endCursor: null, hasNextPage: false },
                edges: [
                  {
                    starredAt: "2020-01-02T00:00:00Z",
                    node: {
                      login: "b",
                      name: "b",
                      avatarUrl: "y",
                      followers: { totalCount: 2 },
                      repositories: { totalCount: 0, nodes: [] },
                    },
                  },
                ],
              },
            },
          },
        },
      });

    const { fetchAllRepoStargazers } = await import("@/api/graphql");
    const p = fetchAllRepoStargazers("owner/name");

    await vi.runAllTimersAsync();
    const res = await p;

    expect(postMock).toHaveBeenCalledTimes(2);
    expect(res.map((x) => x.login)).toEqual(["a", "b"]);

    vi.useRealTimers();
  });
});

