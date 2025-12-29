import { faker } from "@faker-js/faker";
import type { Stargazer } from "@/types";

export function generateStargazersMock(count?: number, seed?: number): Stargazer[] {
  if (typeof seed === "number") faker.seed(seed);
  const cnt = count ?? Math.floor(Math.random() * 100) + 1;

  return Array.from({ length: cnt }, (_, i) => {
    const fullName = faker.person.fullName();
    const login = fullName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 20);

    const ownerStarsCount = faker.number.int({ min: 0, max: 10_000 });
    const collabStarsCount = faker.number.int({ min: 0, max: 10_000 });

    return {
      login: `${login || "user"}_${i + 1}`,
      name: fullName,
      avatarUrl: faker.image.avatarGitHub(),
      starredAt: faker.date.past({ years: 15 }).toISOString(),
      followersCount: faker.number.int({ min: 0, max: 10_000 }),
      starsCount: ownerStarsCount + collabStarsCount,
      ownerStarsCount,
      collabStarsCount,
      publicReposCount: faker.number.int({ min: 0, max: 100 }),
    } satisfies Stargazer;
  });
}
