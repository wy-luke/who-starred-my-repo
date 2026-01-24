import { type DefaultError, type InfiniteData, useInfiniteQuery, useIsRestoring } from "@tanstack/react-query";
import { useEffect, useMemo, useRef } from "react";
import { fetchRepoStargazers } from "@/api/graphql";
import type { SortKey, SortOrder, Stargazer, StargazerWithInfluence } from "@/types";
import type { FetchRepoStargazersResponse } from "@/types/graphql";
import { compareStargazer } from "@/utils/helper";
import { computeInfluenceScore } from "@/utils/influence";

const ITEMS_PER_PAGE_NORMAL = 50;
const ITEMS_PER_PAGE_DEEP = 100;
const AUTO_FETCH_DELAY = 150;

export type UseStargazersOptions = {
  repo: string;
  sort: SortKey;
  dir: SortOrder;
  /** If true, fetch full repository star data (slower but more detailed) */
  deepMode?: boolean;
};

export type UseStargazersReturn = {
  stargazers: StargazerWithInfluence[];
  sortedStargazers: StargazerWithInfluence[];
  error: Error | null;
  isError: boolean;
  isBusy: boolean;
  isLoadingMore: boolean;
  hasNextPage: boolean;
};

export function useStargazers({ repo, sort, dir, deepMode = false }: UseStargazersOptions): UseStargazersReturn {
  const pageSize = deepMode ? ITEMS_PER_PAGE_DEEP : ITEMS_PER_PAGE_NORMAL;
  const { data, error, isError, isFetching, isFetchingNextPage, hasNextPage, fetchNextPage, fetchStatus } =
    useInfiniteQuery<
      FetchRepoStargazersResponse,
      DefaultError,
      InfiniteData<FetchRepoStargazersResponse>,
      readonly [string, string, boolean],
      string | null
    >({
      queryKey: ["stargazers", repo, deepMode],
      queryFn: ({ pageParam }) => fetchRepoStargazers({ data: { repo, limit: pageSize, offset: pageParam, deepMode } }),
      initialPageParam: null,
      getNextPageParam: (lastPage) => lastPage.nextPageParam,
      staleTime: Infinity, // Avoid refetching existing data
      gcTime: 1000 * 60 * 60 * 1, // 1 hour
      refetchOnWindowFocus: false,
      refetchOnMount: false, // Ensure we don't refetch on mount if we have data
      retry: 1,
      enabled: !!repo,
    });

  // Flatten pages into a single array and compute influence scores
  const stargazers = useMemo<StargazerWithInfluence[]>(() => {
    if (!data?.pages) return [];
    const allData: Stargazer[] = data.pages.flatMap((page) => page.data);
    return allData.map((s) => ({ ...s, influence: computeInfluenceScore(s) }));
  }, [data?.pages]);

  // Auto-fetch remaining pages in background
  const autoFetchRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && repo) {
      autoFetchRef.current = setTimeout(() => {
        fetchNextPage();
      }, AUTO_FETCH_DELAY);
    }
    return () => {
      if (autoFetchRef.current) {
        clearTimeout(autoFetchRef.current);
      }
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, repo]);

  const isRestoring = useIsRestoring();
  const isBusy = isRestoring || fetchStatus === "fetching" || isFetching;
  const isLoadingMore = isFetchingNextPage;

  const sortedStargazers = useMemo(() => {
    const list = [...stargazers];
    list.sort((a, b) => compareStargazer(a, b, sort, dir));
    return list;
  }, [stargazers, sort, dir]);

  return {
    stargazers,
    sortedStargazers,
    error: error ?? null,
    isError,
    isBusy,
    isLoadingMore,
    hasNextPage: hasNextPage ?? false,
  };
}
