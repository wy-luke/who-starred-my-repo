import type { SortKey, SortOrder, StargazerWithInfluence } from "@/types";

/**
 * 将数字格式化为「紧凑记法」（如 1.2K / 3.4M），最多保留 1 位小数
 */
export function fmtNum(n?: number) {
  if (typeof n !== "number" || !Number.isFinite(n)) return "-";

  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);
}

/**
 * 计算 ln(1 + x)，并处理 x 为负数的情况
 */
export function ln1p(x: number) {
  return Math.log1p(Math.max(0, x));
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
  const valA = a[key];
  const valB = b[key];

  // 主要排序逻辑
  if (valA !== valB) {
    const result = valA > valB ? 1 : -1;
    return order === "asc" ? result : -result;
  }

  // 如果主要排序字段相同，则按登录名（字母序）作为次要排序
  if (a.login === b.login) return 0;
  return a.login > b.login ? 1 : -1;
}
