import { type DefaultError, type QueryClient, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownUp, Loader2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { fetchAllRepoStargazers, repoSchema } from "@/api/graphql";
import StargazerCard from "@/components/stargazer-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import type { Stargazer, StargazerWithInfluence } from "@/types";
import { compareIsoString, compareNum, compareText } from "@/utils/helper";
import { computeInfluenceScore } from "@/utils/influence";

const sortKeySchema = z.enum(["influence", "starredAt", "followers", "stars", "repos"]);
type SortKey = z.infer<typeof sortKeySchema>;

const sortDirSchema = z.enum(["desc", "asc"]);
type SortDir = z.infer<typeof sortDirSchema>;

type SearchParams = { repo?: string; sort?: SortKey; dir?: SortDir };

const sortLabels: Record<SortKey, string> = {
  influence: "Influence",
  starredAt: "Starred Date",
  followers: "Followers Count",
  stars: "Stars Count",
  repos: "Repos Count",
};

const stargazersQueryOptions = (repo: string) => ({
  queryKey: ["stargazers", repo] as const,
  queryFn: () => fetchAllRepoStargazers(repo),
  staleTime: 5 * 60 * 1000,
  gcTime: 30 * 60 * 1000,
  refetchOnWindowFocus: false,
  retry: 1,
});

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
  loaderDeps: ({ search }: { search: { repo?: string } }) => ({ repo: search.repo ?? "" }),
  loader: async ({ context, deps }: { context: { queryClient: QueryClient }; deps: { repo: string } }) => {
    const repo = deps.repo;
    if (!repo) return;
    await context.queryClient.ensureQueryData(stargazersQueryOptions(repo));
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

  const {
    data: stargazers = [],
    error,
    isError,
    isFetching,
    fetchStatus,
  } = useQuery<Stargazer[], DefaultError, StargazerWithInfluence[]>({
    ...stargazersQueryOptions(repo),
    enabled: !!repo,
    select: (d) => d.map((s) => ({ ...s, influence: computeInfluenceScore(s) })),
  });

  const isBusy = fetchStatus === "fetching" || isFetching;

  const sortedStargazers = useMemo(() => {
    const list = [...stargazers];

    const direction: 1 | -1 = dir === "asc" ? 1 : -1;

    list.sort((a, b) => {
      let primary = 0;
      switch (sort) {
        case "influence":
          primary = compareNum(a.influence, b.influence, direction);
          break;
        case "starredAt":
          primary = compareIsoString(a.starredAt, b.starredAt, direction);
          break;
        case "followers":
          primary = compareNum(a.followersCount, b.followersCount, direction);
          break;
        case "stars":
          primary = compareNum(a.starsCount, b.starsCount, direction);
          break;
        case "repos":
          primary = compareNum(a.publicReposCount, b.publicReposCount, direction);
          break;
        default:
          primary = 0;
      }

      if (!Number.isFinite(primary)) primary = 0;
      if (primary !== 0) return primary;

      return compareText(a.login, b.login);
    });

    return list;
  }, [stargazers, sort, dir]);

  const parsedRepo = useMemo(() => repoSchema.safeParse(normalizedInput), [normalizedInput]);

  const hasRepo = !!repo;
  const hasResults = stargazers.length > 0;

  const INITIAL_VISIBLE = 120;
  const PAGE_SIZE = 120;
  // Avoid rendering too many cards at once for better performance on large lists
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
    navigate({ search: (prev: SearchParams) => ({ ...prev, sort: next }) });
  };

  const toggleSortDir = () => {
    navigate({
      search: (prev: SearchParams) => ({
        ...prev,
        dir: dir === "asc" ? "desc" : "asc",
      }),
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
  const showInitialLoading = hasRepo && !hasResults && isBusy && !isError;
  const showEmptyState = hasRepo && !hasResults && !isBusy && !isError;

  return (
    <div
      className={`min-h-screen bg-linear-to-b from-slate-50 to-slate-100 ${
        !hasRepo && !hasResults ? "flex items-center" : ""
      }`}
    >
      <section className={`max-w-5xl mx-auto text-center ${!hasRepo && !hasResults ? "-mt-40" : "pt-10 pb-5"}`}>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">Who Starred My Repo</h1>
        <p className="mt-3 mb-6 text-slate-600">Find the hidden guru!</p>

        <div className="flex gap-3 items-center justify-center">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAnalyze();
              }
            }}
            className="w-80"
            placeholder="wy-luke/who-starred-my-repo"
            aria-label="Repository"
            aria-invalid={showValidationError}
          />
          <Button onClick={handleAnalyze} disabled={!parsedRepo.success || isBusy}>
            {isBusy ? <Loader2 className="animate-spin" /> : null}
            Analyze
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleClear}
            disabled={isBusy || input.length === 0}
            title="Clear"
            aria-label="Clear"
          >
            <X />
          </Button>
        </div>

        {showValidationError ? (
          <div className="mt-2 text-sm text-destructive">Please enter a valid repo, e.g. facebook/react</div>
        ) : null}

        {isError ? (
          <div
            role="alert"
            className="mt-4 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-left"
          >
            <div className="text-sm font-medium text-destructive">Request failed</div>
            <div className="mt-1 text-sm text-muted-foreground wrap-break-word">
              {error?.message || "Unknown error"}
            </div>
          </div>
        ) : null}

        {showInitialLoading ? <div className="mt-4 text-sm text-muted-foreground">Loading…</div> : null}

        {showEmptyState ? (
          <div className="mt-4 text-sm text-muted-foreground">
            No stargazers found. The repo may not exist or is inaccessible.
          </div>
        ) : null}

        {hasResults ? (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
            <span>Sort by:</span>
            <Select value={sort} onValueChange={(v) => handleSortKeyChange(sortKeySchema.parse(v))}>
              <SelectTrigger className="w-44">
                <SelectValue className="hidden!" />
                <span className="line-clamp-1 flex items-center gap-2">{sortLabels[sort]}</span>
              </SelectTrigger>
              <SelectContent>
                {Object.entries(sortLabels).map(([k, label]) => (
                  <SelectItem key={k} value={k}>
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
              title={dir === "asc" ? "Ascending" : "Descending"}
              aria-label="Toggle sort direction"
            >
              <ArrowDownUp />
            </Button>

            <span className="ml-1">
              {isPaginated ? (
                <>
                  Showing {shownCount} / {totalCount}
                </>
              ) : (
                <>Total {totalCount}</>
              )}
            </span>
          </div>
        ) : null}
      </section>

      {hasResults ? (
        <section className="max-w-6xl mx-auto px-4 pb-16">
          <Separator className="mb-6" />

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 justify-items-center items-center">
            {visibleStargazers.map((s) => (
              <StargazerCard key={s.login} s={s} />
            ))}
          </div>

          {sortedStargazers.length > visibleCount ? (
            <div className="mt-8 flex justify-center">
              <Button type="button" variant="outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
                Show more
              </Button>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
