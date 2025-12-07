import axios from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchRepoStargazers } from "../src/api/graphql";

vi.mock("axios", () => ({ default: { post: vi.fn() } }));

type RepoStargazersData = Parameters<typeof fetchRepoStargazers>[0];

describe("fetchRepoStargazers (GraphQL)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("transforms edges into domain stargazers with single-pass aggregation", async () => {
    const payload = {
      data: {
        repository: {
          stargazers: {
            pageInfo: { endCursor: "CURSOR_123", hasNextPage: true },
            edges: [
              {
                starredAt: "2020-01-01T00:00:00Z",
                node: {
                  login: "user1",
                  name: "User One",
                  avatarUrl: "https://avatars.example/user1",
                  followers: { totalCount: 42 },
                  repositories: {
                    totalCount: 2,
                    nodes: [
                      { stargazerCount: 10, owner: { login: "user1" } },
                      { stargazerCount: 5, owner: { login: "another" } },
                    ],
                  },
                },
              },
            ],
          },
        },
      },
      errors: undefined,
    };

    (axios.post as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({ data: payload });

    const res = await fetchRepoStargazers("owner/repo", 100, null);
    expect(res.nextPageParam).toBe("CURSOR_123");
    expect(res.data).toHaveLength(1);
    const s = res.data[0];
    expect(s.login).toBe("user1");
    expect(s.followersCount).toBe(42);
    expect(s.ownerStarsCount).toBe(10);
    expect(s.collabStarsCount).toBe(5);
    expect(s.starsCount).toBe(15);
    expect(s.publicReposCount).toBe(2);
  });

  it("returns empty result when repository is null", async () => {
    const payload = { data: { repository: null }, errors: undefined };
    (axios.post as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({ data: payload });

    const res = await fetchRepoStargazers("owner/repo", 50, null);
    expect(res.data).toEqual([]);
    expect(res.nextPageParam).toBeNull();
  });

  it("throws when GraphQL returns errors", async () => {
    const payload = { data: null, errors: [{ message: "Bad things happened" }] };
    (axios.post as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({ data: payload });

    await expect(fetchRepoStargazers("owner/repo", 50, null)).rejects.toThrow(/GitHub GraphQL responded with errors/i);
  });

  it("throws Zod error on invalid repo input", async () => {
    await expect(fetchRepoStargazers("invalid repo", 100, null)).rejects.toThrow(/Please input a valid repo name/i);
  });

  it("wraps network errors with readable context", async () => {
    (axios.post as unknown as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("ENOTFOUND"));
    await expect(fetchRepoStargazers("owner/repo", 100, null)).rejects.toThrow(/Network error calling GitHub GraphQL/i);
  });
});
