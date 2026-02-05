import {
  type DefaultError,
  type InfiniteData,
  useInfiniteQuery,
  useIsRestoring,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useMemo, useRef } from "react";
import { fetchRepoStargazers } from "@/api/graphql";
import type { SortKey, SortOrder, Stargazer, StargazerWithInfluence } from "@/types";
import type { FetchRepoStargazersResponse, RateLimitInfo } from "@/types/graphql";
import { compareStargazer } from "@/utils/helper";
import { computeInfluenceScore } from "@/utils/influence";

const ITEMS_PER_PAGE_NORMAL = 100;
const ITEMS_PER_PAGE_DEEP = 50;
const AUTO_FETCH_DELAY = 500;
const RETRY_COUNT = 2;

export type UseStargazersOptions = {
  repo: string;
  sort: SortKey;
  dir: SortOrder;
  /** If true, fetch full repository star data (slower but more detailed) */
  deepMode?: boolean;
  /** User-provided GitHub token */
  userToken?: string;
};

export type UseStargazersReturn = {
  stargazers: StargazerWithInfluence[];
  sortedStargazers: StargazerWithInfluence[];
  error: Error | null;
  isError: boolean;
  isBusy: boolean;
  isLoadingMore: boolean;
  hasNextPage: boolean;
  rateLimit: RateLimitInfo | null;
  refetch: () => void;
  isCacheHit: boolean;
};

export function useStargazers({
  repo,
  sort,
  dir,
  deepMode = false,
  userToken,
}: UseStargazersOptions): UseStargazersReturn {
  const queryClient = useQueryClient();
  const pageSize = deepMode ? ITEMS_PER_PAGE_DEEP : ITEMS_PER_PAGE_NORMAL;
  const {
    data,
    error,
    isError,
    failureCount,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    fetchStatus,
    dataUpdatedAt,
  } = useInfiniteQuery<
    FetchRepoStargazersResponse,
    DefaultError,
    InfiniteData<FetchRepoStargazersResponse>,
    readonly [string, string, boolean],
    string | null
  >({
    queryKey: ["stargazers", repo, deepMode],
    queryFn: ({ pageParam }) =>
      fetchRepoStargazers({ data: { repo, limit: pageSize, offset: pageParam, deepMode, userToken } }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextPageParam,
    staleTime: Infinity, // Avoid refetching existing data
    gcTime: 1000 * 60 * 60 * 1, // 1 hour
    refetchOnWindowFocus: false,
    refetchOnMount: false, // Ensure we don't refetch on mount if we have data
    retry: RETRY_COUNT,
    retryDelay: (attemptIndex, error) => {
      // Check if error message contains wait time suggestion
      const match = error.message.match(/wait (\d+(\.\d+)?)s/);
      if (match) {
        const seconds = parseFloat(match[1]);
        return Math.ceil(seconds * 1000) + 1000; // Wait slightly longer than requested
      }
      // Default exponential backoff
      return Math.min(1000 * 2 ** attemptIndex, 30000);
    },
    enabled: !!repo,
  });

  // Track mount time to detect cache hits
  const mountTime = useRef(Date.now()).current;
  // If dataUpdatedAt is less than mountTime, it means the data was already there (cached) before this component mounted
  const isCacheHit = !!(data && !isFetching && dataUpdatedAt > 0 && dataUpdatedAt < mountTime);

  // Flatten pages into a single array and compute influence scores
  const stargazers = useMemo<StargazerWithInfluence[]>(() => {
    if (!data?.pages) return [];
    const allData: Stargazer[] = data.pages.flatMap((page) => page.data);
    return allData.map((s) => ({ ...s, influence: computeInfluenceScore(s) }));
  }, [data?.pages]);

  // Auto-fetch remaining pages in background
  const autoFetchRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isRateLimitError = (error?.message ?? "").toLowerCase().includes("rate limit");

  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && repo && !isRateLimitError) {
      autoFetchRef.current = setTimeout(() => {
        fetchNextPage();
      }, AUTO_FETCH_DELAY);
    }
    return () => {
      if (autoFetchRef.current) {
        clearTimeout(autoFetchRef.current);
      }
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, repo, isRateLimitError]);

  const isRestoring = useIsRestoring();
  const isBusy = isRestoring || fetchStatus === "fetching" || isFetching;
  const isLoadingMore = isFetchingNextPage;

  const sortedStargazers = useMemo(() => {
    const list = [...stargazers];
    list.sort((a, b) => compareStargazer(a, b, sort, dir));
    return list;
  }, [stargazers, sort, dir]);

  const rateLimit = useMemo(() => {
    if (!data?.pages?.length) return null;
    const lastPage = data.pages[data.pages.length - 1];
    const systemRateLimit = lastPage.rateLimit;

    if (!systemRateLimit) return null;

    // Accumulate cost from all pages
    const totalCost = data.pages.reduce((acc, page) => acc + (page.rateLimit?.cost ?? 0), 0);

    return {
      ...systemRateLimit,
      // If it's a cache hit, cost is effectively 0 for this session
      cost: isCacheHit ? 0 : totalCost,
    };
  }, [data?.pages, isCacheHit]);

  // Only show error after all retries are exhausted (retry: 1 means failureCount > 1)
  const isFullyFailed = isError && failureCount > RETRY_COUNT;

  return {
    stargazers,
    sortedStargazers,
    error: isFullyFailed ? (error ?? null) : null,
    isError: isFullyFailed,
    isBusy,
    isLoadingMore,
    hasNextPage: hasNextPage ?? false,
    rateLimit,
    refetch: () => {
      queryClient.resetQueries({ queryKey: ["stargazers", repo, deepMode] });
    },
    isCacheHit,
  };
}
