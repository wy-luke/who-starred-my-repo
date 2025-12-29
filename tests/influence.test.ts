import { describe, expect, it } from "vitest";

import type { Stargazer } from "@/types";
import { computeInfluenceScore } from "@/utils/influence";

describe("computeInfluenceScore", () => {
  const base = {
    login: "u",
    name: "u",
    avatarUrl: "a",
    starredAt: "2020-01-01T00:00:00Z",
    followersCount: 0,
    starsCount: 0,
    ownerStarsCount: 0,
    collabStarsCount: 0,
    publicReposCount: 0,
  } satisfies Stargazer;

  it("returns 0 when metrics are missing", () => {
    expect(
      computeInfluenceScore({
        ...base,
        followersCount: undefined as unknown as number,
        ownerStarsCount: undefined as unknown as number,
        collabStarsCount: undefined as unknown as number,
        publicReposCount: undefined as unknown as number,
      }),
    ).toBe(0);
  });

  it("computes weighted score and rounds to 1 decimal", () => {
    expect(computeInfluenceScore({ ...base, followersCount: 1, publicReposCount: 1 })).toBe(0.6);
    expect(
      computeInfluenceScore({
        ...base,
        followersCount: 1,
        ownerStarsCount: 1,
        collabStarsCount: 1,
        publicReposCount: 1,
      }),
    ).toBe(1);
  });
});

