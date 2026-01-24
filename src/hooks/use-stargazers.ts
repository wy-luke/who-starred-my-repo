import { type DefaultError, type InfiniteData, useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef } from "react";
import { type FetchRepoStargazersResponse, fetchRepoStargazers } from "@/api/graphql";
import type { SortKey, SortOrder, Stargazer, StargazerWithInfluence } from "@/types";
import { compareStargazer } from "@/utils/helper";
import { computeInfluenceScore } from "@/utils/influence";

const ITEMS_PER_PAGE = 50;
const AUTO_FETCH_DELAY = 150;

export type UseStargazersOptions = {
  repo: string;
  sort: SortKey;
  dir: SortOrder;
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

export function useStargazers({ repo, sort, dir }: UseStargazersOptions): UseStargazersReturn {
  const { data, error, isError, isFetching, isFetchingNextPage, hasNextPage, fetchNextPage, fetchStatus } =
    useInfiniteQuery<
      FetchRepoStargazersResponse,
      DefaultError,
      InfiniteData<FetchRepoStargazersResponse>,
      readonly [string, string],
      string | null
    >({
      queryKey: ["stargazers", repo],
      queryFn: ({ pageParam }) => fetchRepoStargazers({ data: { repo, limit: ITEMS_PER_PAGE, offset: pageParam } }),
      initialPageParam: null,
      getNextPageParam: (lastPage) => lastPage.nextPageParam,
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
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

  const isBusy = fetchStatus === "fetching" || isFetching;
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
