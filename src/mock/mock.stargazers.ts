import { faker } from "@faker-js/faker";
import type { Stargazer } from "@/types";

faker.seed(2025);

export const stargazersMock: Stargazer[] = [
  ...Array.from({ length: 50 }, (_, i) => {
    const fullName = faker.person.fullName();
    const login = fullName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 20);

    return {
      login: `${login || "user"}_${i + 1}`,
      name: fullName,
      avatarUrl: faker.image.avatarGitHub(),
      starredAt: faker.date.past({ years: 15 }).toISOString(),
      followersCount: faker.number.int({ min: 0, max: 100_000 }),
      starsCount: faker.number.int({ min: 0, max: 100_000 }),
      ownerStarsCount: faker.number.int({ min: 0, max: 100_000 }),
      collabStarsCount: faker.number.int({ min: 0, max: 100_000 }),
      publicReposCount: faker.number.int({ min: 0, max: 100_000 }),
    } satisfies Stargazer;
  }),
];
