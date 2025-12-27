// import axios from "axios";
// import { z } from "zod";
// import { env } from "@/env";
// import type { Stargazer } from "@/types";

// type FetchRepoStargazersResponseRaw = {
//   /** 2011-01-26T19:06:43Z */
//   starred_at: string;
//   user: {
//     login: string;
//     id: number;
//     node_id: string;
//     avatar_url: string;
//     gravatar_id: string;
//     url: string;
//     html_url: string;
//     followers_url: string;
//     following_url: string;
//     gists_url: string;
//     starred_url: string;
//     subscriptions_url: string;
//     organizations_url: string;
//     repos_url: string;
//     events_url: string;
//     received_events_url: string;
//     type: string;
//     user_view_type: string;
//     site_admin: boolean;
//   };
// }[];

// type FetchRepoStargazersResponse = {
//   data: Partial<Stargazer>[];
//   nextPage?: number;
// };

// async function fetchRepoStargazers(repo: string, page = 1, perPage = 100): Promise<FetchRepoStargazersResponse> {
//   const repoSchema = z
//     .string()
//     .trim()
//     .regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/, "Please input a valid repo name (e.g. facebook/react)");

//   const normalized = repoSchema.parse(repo);

//   const response = await axios.get<FetchRepoStargazersResponseRaw>(`/repos/${normalized}/stargazers`, {
//     baseURL: "https://api.github.com",
//     headers: {
//       "X-GitHub-Api-Version": "2022-11-28",
//       Authorization: `Bearer ${env.VITE_GITHUB_TOKEN}`,
//       Accept: "application/vnd.github.star+json",
//     },
//     params: {
//       page,
//       per_page: perPage,
//     },
//   });

//   const linkHeader = response.headers.link as string | undefined;
//   const pagination = parseLinkHeader(linkHeader);

//   const stargazers = response.data.map(
//     (item): Partial<Stargazer> => ({
//       login: item.user.login,
//       name: item.user.login,
//       avatarUrl: item.user.avatar_url,
//       starredAt: item.starred_at,
//     }),
//   );

//   return { data: stargazers, nextPage: pagination.next?.page };
// }

// type LinkRel = "next" | "prev" | "last" | "first";
// export type ParsedLinkHeader = Partial<Record<LinkRel, { url: string; page?: number }>>;

// /**
//  * Parse the Link header to get the pagination info
//  * https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api?apiVersion=2022-11-28
//  */
// function parseLinkHeader(header: string | undefined): ParsedLinkHeader {
//   if (!header) return {};

//   const result: ParsedLinkHeader = {};
//   const re = /<([^>]+)>\s*;\s*rel="([^"]+)"/g;
//   for (const m of header.matchAll(re)) {
//     const url = m[1];
//     const rel = m[2] as LinkRel;
//     if (rel === "next" || rel === "prev" || rel === "last" || rel === "first") {
//       let page: number | undefined;
//       try {
//         const u = new URL(url);
//         const p = u.searchParams.get("page");
//         page = p ? Number.parseInt(p, 10) : undefined;
//       } catch {
//         page = undefined;
//       }
//       result[rel] = { url, page };
//     }
//   }
//   return result;
// }
