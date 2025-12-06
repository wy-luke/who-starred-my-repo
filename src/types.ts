export type Stargazer = {
  login: string;
  name: string;
  avatarUrl: string;
  starredAt: string;
  followersCount: number;
  starsCount?: number;
  ownerStarsCount?: number;
  collabStarsCount?: number;
  publicReposCount?: number;
};
