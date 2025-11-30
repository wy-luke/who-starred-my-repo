import axios from "axios";
import { stargazersMock } from "@/mock/mock.stargazers";
import type { Stargazer } from "@/types";

axios.defaults.baseURL = "https://api.github.com";
axios.defaults.headers.common["X-GitHub-Api-Version"] = "2022-11-28";

export async function fetchRepoStargazers(repo: string) {
  const normalized = repo.trim();
  if (!normalized || !normalized.includes("/")) {
    throw new Error("Please input a valid repo name (e.g. facebook/react)");
  }

  // const response = await axios.get<Stargazer[]>(`/repos/${normalized}/stargazers`, {
  //   headers: {
  //     Accept: "application/vnd.github.star+json",
  //   },
  //   params: {
  //     per_page: 100,
  //     page: 1,
  //   },
  // });
  // return response.data;

  return new Promise<Stargazer[]>((resolve) => {
    setTimeout(() => {
      resolve(stargazersMock);
    }, 1000);
  });
}
