export type Stargazer = {
  login: string;
  name: string;
  avatarUrl: string;
  /** ISOString, e.g. 2011-01-26T19:06:43Z */
  starredAt: string;
  followersCount: number;
  publicReposCount: number;
  starsCount?: number;
  ownerStarsCount?: number;
  collabStarsCount?: number;
};

export type StargazerWithInfluence = Stargazer & { influence: number };

export const SORT_KEYS = ["influence", "starredAt", "followers", "stars", "repos"] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export const SORT_ORDERS = ["desc", "asc"] as const;
export type SortOrder = (typeof SORT_ORDERS)[number];
