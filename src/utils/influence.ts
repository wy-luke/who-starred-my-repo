import type { Stargazer } from "@/types";

const WEIGHTS = {
  followers: 0.5,
  ownerStars: 0.25,
  collabStars: 0.2,
  repos: 0.05,
} as const;

/**
 * 影响力评分
 */
export function computeInfluenceScore(s: Stargazer): number {
  const followers = s.followersCount ?? 0;
  const ownerStars = s.ownerStarsCount ?? 0;
  const collabStars = s.collabStarsCount ?? 0;
  const publicRepos = s.publicReposCount ?? 0;

  const F = followers;
  const O = ownerStars;
  const C = collabStars;
  const R = publicRepos;

  const score = WEIGHTS.followers * F + WEIGHTS.ownerStars * O + WEIGHTS.collabStars * C + WEIGHTS.repos * R;
  return Math.round(score * 10) / 10;
}
