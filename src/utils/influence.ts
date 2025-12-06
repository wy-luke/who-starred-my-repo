import type { Stargazer } from "@/types";

const ln1p = (x: number) => Math.log1p(Math.max(0, x));

// 权重：followers 与 totalStars 非常重要，repo 数权重极低
const WEIGHTS = {
  followers: 0.5,
  stars: 0.45,
  repos: 0.05,
} as const;

// 星来源权重：Owner 略高于 Collaborator
const STAR_SOURCE_WEIGHTS = {
  owner: 1.1,
  collab: 1.0,
} as const;

/**
 * 影响力评分（非归一化加权对数）
 */
export function computeInfluenceScore(s: Stargazer): number {
  const followers = s.followersCount ?? 0;
  const ownerStars = s.ownerStarsCount ?? 0;
  const collabStars = s.collabStarsCount ?? 0;
  const totalStars = STAR_SOURCE_WEIGHTS.owner * ownerStars + STAR_SOURCE_WEIGHTS.collab * collabStars;
  const publicRepos = s.publicReposCount ?? 0;

  const F = ln1p(followers);
  const S = ln1p(totalStars);
  const R = ln1p(publicRepos);

  const score = WEIGHTS.followers * F + WEIGHTS.stars * S + WEIGHTS.repos * R;
  return score;
}
