import { z } from "zod";
import { SORT_KEYS, SORT_ORDERS } from "@/types";

export const repoSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/, "Please input a valid repo name (e.g. facebook/react)");

export const sortKeySchema = z.enum(SORT_KEYS);
export const sortDirSchema = z.enum(SORT_ORDERS);

export const fetchRepoStargazersParamsSchema = z.object({
  repo: repoSchema,
  limit: z.number().default(100).optional(),
  offset: z.string().nullable().optional(),
  /** If true, fetch full repository star data (slower but more detailed) */
  deepMode: z.boolean().default(false).optional(),
  /** User-provided GitHub token (optional, takes priority over server token) */
  userToken: z.string().optional(),
});

export type FetchRepoStargazersParams = z.infer<typeof fetchRepoStargazersParamsSchema>;
