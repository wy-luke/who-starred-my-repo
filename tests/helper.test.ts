import { describe, expect, it } from "vitest";

import type { StargazerWithInfluence } from "@/types";
import { compareStargazer, fmtNum } from "@/utils/helper";

describe("fmtNum", () => {
  it("returns '-' for non-numbers", () => {
    expect(fmtNum()).toBe("-");
    expect(fmtNum(Number.NaN)).toBe("-");
    expect(fmtNum(Number.POSITIVE_INFINITY)).toBe("-");
  });

  it("formats numbers in compact notation", () => {
    expect(fmtNum(12)).toBe("12");
    expect(fmtNum(1200)).toBe("1.2K");
    expect(fmtNum(1_250_000)).toBe("1.3M");
  });
});

describe("compareStargazer", () => {
  const base = {
    name: "n",
    avatarUrl: "a",
    starredAt: "2020-01-01T00:00:00Z",
    followersCount: 0,
    starsCount: 0,
    ownerStarsCount: 0,
    collabStarsCount: 0,
    publicReposCount: 0,
    influence: 0,
  } satisfies Omit<StargazerWithInfluence, "login">;

  it("sorts by key and order", () => {
    const a: StargazerWithInfluence = { ...base, login: "a", followersCount: 10 };
    const b: StargazerWithInfluence = { ...base, login: "b", followersCount: 5 };

    expect(compareStargazer(a, b, "followers", "asc")).toBeGreaterThan(0);
    expect(compareStargazer(a, b, "followers", "desc")).toBeLessThan(0);
  });

  it("uses login as tie-breaker (ascending)", () => {
    const a: StargazerWithInfluence = { ...base, login: "alice", followersCount: 10 };
    const b: StargazerWithInfluence = { ...base, login: "bob", followersCount: 10 };

    expect(compareStargazer(a, b, "followers", "asc")).toBeLessThan(0);
    expect(compareStargazer(a, b, "followers", "desc")).toBeLessThan(0);
  });
});
