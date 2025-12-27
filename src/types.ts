export type Stargazer = {
  login: string;
  name: string;
  avatarUrl: string;
  /** ISOString, e.g. 2011-01-26T19:06:43Z */
  starredAt: string;
  followersCount: number;
  starsCount: number;
  ownerStarsCount: number;
  collabStarsCount: number;
  publicReposCount: number;
};

export type StargazerWithInfluence = Stargazer & { influence: number };
