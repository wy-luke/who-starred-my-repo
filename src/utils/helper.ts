import type { SortKey, SortOrder, StargazerWithInfluence } from "@/types";

/**
 * Format a number into compact notation (e.g. 1.2K / 3.4M), with at most 1 decimal place
 */
export function fmtNum(n?: number) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "-";

  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);
}

const SORT_KEY_MAP: Record<SortKey, keyof StargazerWithInfluence> = {
  influence: "influence",
  starredAt: "starredAt",
  followers: "followersCount",
  stars: "starsCount",
  repos: "publicReposCount",
};

export function compareStargazer(
  a: StargazerWithInfluence,
  b: StargazerWithInfluence,
  sortKey: SortKey,
  order: SortOrder,
) {
  const key = SORT_KEY_MAP[sortKey];

  // Handle optional fields (starsCount may be undefined in normal mode)
  const valA = a[key] ?? 0;
  const valB = b[key] ?? 0;

  // main sort logic
  if (valA !== valB) {
    const result = valA > valB ? 1 : -1;
    return order === "asc" ? result : -result;
  }

  // if values are equal, sort by login name
  if (a.login === b.login) return 0;
  return a.login > b.login ? 1 : -1;
}
