import { type DefaultError, type InfiniteData, useInfiniteQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownUp, Info, Search, X } from "lucide-react";
import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { type FetchRepoStargazersResponse, fetchRepoStargazers, repoSchema } from "@/api/graphql";
import { Github } from "@/components/icons/github";
import StargazerCard from "@/components/stargazer-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  SORT_KEYS,
  SORT_ORDERS,
  type SortKey,
  type SortOrder,
  type Stargazer,
  type StargazerWithInfluence,
} from "@/types";
import { compareStargazer, fmtNum } from "@/utils/helper";
import { computeInfluenceScore } from "@/utils/influence";

type SearchParams = { repo?: string; sort?: SortKey; dir?: SortOrder };

const sortKeySchema = z.enum(SORT_KEYS);
const sortDirSchema = z.enum(SORT_ORDERS);

const SORT_LABELS: Record<SortKey, string> = {
  influence: "Influence Score",
  starredAt: "Starred Date",
  followers: "Followers Count",
  stars: "Stars Count",
  repos: "Repos Count",
};

const ITEMS_PER_PAGE = 50;
const AUTO_FETCH_DELAY = 150;

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>) => {
    const result: SearchParams = {};

    const repoRaw = z.string().optional().safeParse(search.repo);
    if (repoRaw.success) {
      const normalized = repoRaw.data?.trim();
      if (normalized && repoSchema.safeParse(normalized).success) result.repo = normalized;
    }

    const sortParsed = sortKeySchema.optional().safeParse(search.sort);
    if (sortParsed.success && sortParsed.data) result.sort = sortParsed.data;

    const dirParsed = sortDirSchema.optional().safeParse(search.dir);
    if (dirParsed.success && dirParsed.data) result.dir = dirParsed.data;

    return result;
  },
  component: App,
});

function App() {
  const { repo = "", sort = "influence", dir = "desc" } = Route.useSearch();
  const navigate = Route.useNavigate();

  const [input, setInput] = useState(repo);
  useEffect(() => {
    setInput(repo);
  }, [repo]);

  const normalizedInput = useMemo(() => input.trim(), [input]);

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

  const parsedRepo = useMemo(() => repoSchema.safeParse(normalizedInput), [normalizedInput]);

  const hasRepo = !!repo;
  const hasResults = stargazers.length > 0;

  const INITIAL_VISIBLE = 120;
  const PAGE_SIZE = 120;
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  useEffect(() => {
    if (!repo) return;
    setVisibleCount(INITIAL_VISIBLE);
  }, [repo]);

  const visibleStargazers = useMemo(
    () => sortedStargazers.slice(0, Math.min(visibleCount, sortedStargazers.length)),
    [sortedStargazers, visibleCount],
  );

  const totalCount = sortedStargazers.length;
  const shownCount = Math.min(visibleCount, totalCount);
  const isPaginated = totalCount > INITIAL_VISIBLE;

  const handleAnalyze = () => {
    if (!parsedRepo.success || isBusy) return;
    navigate({
      search: (prev: SearchParams) => ({ ...prev, repo: parsedRepo.data }),
    });
  };

  const handleSortKeyChange = (next: SortKey) => {
    startTransition(() => {
      navigate({ search: (prev: SearchParams) => ({ ...prev, sort: next }) });
    });
  };

  const toggleSortDir = () => {
    startTransition(() => {
      navigate({
        search: (prev: SearchParams) => ({
          ...prev,
          dir: dir === "asc" ? "desc" : "asc",
        }),
      });
    });
  };

  const handleClear = () => {
    if (isBusy) return;
    setInput("");
    navigate({
      search: (prev: SearchParams) => {
        const { repo: _repo, ...rest } = prev;
        return rest;
      },
    });
  };

  const showValidationError = normalizedInput.length > 0 && !parsedRepo.success;
  const showEmptyState = hasRepo && !hasResults && !isBusy && !isError;

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-slate-200 font-sans text-slate-900">
      <div
        className={`relative transition-all duration-700 ease-in-out ${!hasRepo && !hasResults ? "min-h-screen flex flex-col justify-center pb-40" : "pt-12 pb-8"}`}
      >
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="flex justify-center mb-6">
            <a
              href="https://github.com/wy-luke/who-starred-my-repo"
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-4 py-1.5 text-sm font-medium text-slate-600 shadow-sm transition-all hover:bg-white hover:text-slate-900 hover:shadow-md hover:border-slate-300"
            >
              <Github className="size-4 text-slate-500 group-hover:text-slate-900 transition-colors" />
              <span>Star on GitHub</span>
            </a>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 mb-6 drop-shadow-sm">
            Who Starred My Repo?
          </h1>
          <p className="text-lg md:text-xl text-slate-500 mb-10 max-w-lg mx-auto leading-relaxed font-light">
            Reveal the hidden influencers among your stargazers
          </p>

          <div className="relative max-w-lg mx-auto group z-10">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="size-5 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
            </div>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAnalyze();
                }
              }}
              disabled={isBusy}
              className="w-full pl-12 h-14 text-lg bg-white shadow-xl shadow-slate-200/60 border-slate-200 focus:border-slate-400 rounded-2xl transition-all focus:ring-4 focus:ring-slate-100"
              placeholder="e.g. facebook/react"
              aria-label="Repository"
              aria-invalid={showValidationError}
            />
            <div className="absolute inset-y-0 right-2 flex items-center gap-1">
              {input.length > 0 && !isBusy && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handleClear}
                  className="size-9 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 mr-1"
                  title="Clear"
                >
                  <X className="size-4" />
                </Button>
              )}
              <Button
                onClick={handleAnalyze}
                disabled={!parsedRepo.success || isBusy}
                className="h-10 px-5 rounded-xl font-bold shadow-sm transition-all bg-slate-900 hover:bg-slate-800 text-white"
              >
                {isBusy && !hasResults ? <Spinner className="mr-2" /> : null}
                Analyze
              </Button>
            </div>
          </div>

          {showValidationError ? (
            <div className="mt-4 text-sm font-medium text-red-500 animate-in fade-in slide-in-from-top-1">
              Please enter a valid repo format (owner/name)
            </div>
          ) : null}

          {isError ? (
            <div className="mt-8 p-4 rounded-xl border border-red-100 bg-red-50 text-red-600 text-sm max-w-md mx-auto animate-in zoom-in-95 shadow-sm">
              <p className="font-bold mb-1">Analysis Failed</p>
              <p className="opacity-90">{error?.message || "Something went wrong. Please check the repo name."}</p>
            </div>
          ) : null}

          {showEmptyState ? (
            <div className="mt-12 p-8 rounded-2xl border border-slate-200 bg-white shadow-sm max-w-md mx-auto text-center">
              <p className="text-slate-700 font-semibold text-lg">No stargazers found</p>
              <p className="text-slate-500 mt-2">The repository might be empty, private, or hidden.</p>
            </div>
          ) : null}
        </div>
      </div>

      {hasRepo && !hasResults && isBusy && !isError ? (
        <section className="max-w-[90rem] mx-auto px-4 sm:px-6 pb-20">
          <div className="mt-12 rounded-2xl border border-slate-200 bg-white/70 backdrop-blur-sm shadow-sm p-10 flex flex-col items-center gap-4 text-slate-500">
            <Spinner className="size-10 text-slate-400" />
            <div className="text-sm font-semibold tracking-wide uppercase">Fetching stargazers...</div>
          </div>
        </section>
      ) : null}

      {hasResults ? (
        <section className="max-w-[90rem] mx-auto px-4 sm:px-6 pb-20 animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-forwards">
          <div className="sticky top-4 z-20 bg-white/80 backdrop-blur-xl border border-slate-200/60 shadow-sm rounded-2xl p-4 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all supports-[backdrop-filter]:bg-white/60">
            <div className="flex items-center gap-3 text-sm font-medium text-slate-600 pl-2">
              <div className="bg-slate-900 text-white px-3 py-1.5 rounded-full shadow-md shadow-slate-200">
                <span className="font-bold">{fmtNum(totalCount)}</span> Stargazers
              </div>
              {isPaginated && (
                <span className="text-slate-400 border-l border-slate-300 pl-3">Showing top {shownCount}</span>
              )}
              {isLoadingMore ? (
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 border-l border-slate-300 pl-3">
                  <Spinner className="size-3" />
                  <span>Loading more...</span>
                </div>
              ) : hasNextPage ? (
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 border-l border-slate-300 pl-3">
                  <Spinner className="size-3" />
                  <span>Fetching all stargazers...</span>
                </div>
              ) : (
                <span className="text-[11px] text-green-500 border-l border-slate-300 pl-3">✓ All loaded</span>
              )}
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="flex items-center gap-1.5 sm:flex">
                <span className="text-sm text-slate-400 font-medium">Sort by</span>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-3.5 text-slate-400 hover:text-slate-600 transition-colors cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent side="top" className="p-3">
                    <div className="space-y-1.5">
                      <p className="font-semibold text-xs text-white border-b border-slate-700 pb-1.5 mb-1">
                        Influence Score Weights
                      </p>
                      <div className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-[11px] text-slate-400">
                        <span>Followers</span> <span className="font-medium text-slate-200">50%</span>
                        <span>Owner Stars</span> <span className="font-medium text-slate-200">25%</span>
                        <span>Collab Stars</span> <span className="font-medium text-slate-200">20%</span>
                        <span>Public Repos</span> <span className="font-medium text-slate-200">5%</span>
                      </div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Select value={sort} onValueChange={(v) => handleSortKeyChange(sortKeySchema.parse(v))}>
                <SelectTrigger
                  disabled={isBusy && !hasResults}
                  className="w-full sm:w-48 bg-white border-slate-200 focus:ring-slate-200 h-10 rounded-xl font-medium text-slate-700 shadow-sm"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SORT_LABELS).map(([k, label]) => (
                    <SelectItem key={k} value={k} className="cursor-pointer font-medium">
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={toggleSortDir}
                disabled={isBusy && !hasResults}
                className="size-10 rounded-xl border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-sm"
                title={dir === "asc" ? "Ascending" : "Descending"}
              >
                <ArrowDownUp
                  className={`size-4 transition-transform duration-300 ${dir === "asc" ? "rotate-180" : ""}`}
                />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {visibleStargazers.map((s, i) => (
              <div
                key={s.login}
                className="animate-in fade-in zoom-in-95 duration-500 fill-mode-backwards"
                style={{ animationDelay: `${Math.min(i * 50, 1000)}ms` }}
              >
                <StargazerCard s={s} />
              </div>
            ))}
          </div>

          {sortedStargazers.length > visibleCount ? (
            <div className="mt-16 flex justify-center pb-10">
              <Button
                type="button"
                variant="outline"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                disabled={isBusy && !hasResults}
                className="h-12 px-8 rounded-full border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 shadow-sm text-base font-semibold transition-all hover:shadow-md hover:-translate-y-1 bg-white"
              >
                Load more stargazers
              </Button>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
