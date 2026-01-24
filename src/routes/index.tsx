import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { startTransition, useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { ApiKeyInput, useUserToken } from "@/components/api-key-input";
import { Github } from "@/components/icons/github";
import { LanguageSwitch } from "@/components/language-switch";
import { SearchForm } from "@/components/search-form";
import { SortControls } from "@/components/sort-controls";
import { StargazersGrid } from "@/components/stargazers-grid";
import { Spinner } from "@/components/ui/spinner";
import { useStargazers } from "@/hooks/use-stargazers";
import { useTranslation } from "@/i18n";
import { repoSchema, sortDirSchema, sortKeySchema } from "@/schemas";
import type { SortKey, SortOrder } from "@/types";

type SearchParams = { repo?: string; sort?: SortKey; dir?: SortOrder; deep?: boolean };

const INITIAL_VISIBLE = 120;
const PAGE_SIZE = 120;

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

    const deepParsed = z.boolean().optional().safeParse(search.deep);
    if (deepParsed.success && deepParsed.data) result.deep = deepParsed.data;

    return result;
  },
  component: App,
});

function App() {
  const { repo = "", sort = "influence", dir = "desc", deep = false } = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();

  const [input, setInput] = useState(repo);
  const [userToken, setUserToken] = useUserToken();
  const t = useTranslation();

  useEffect(() => {
    setInput(repo);
  }, [repo]);

  const handleGoHome = () => {
    queryClient.cancelQueries({ queryKey: ["stargazers"] });
    setInput("");
    navigate({ search: {} });
  };

  const {
    stargazers,
    sortedStargazers,
    error,
    isError,
    isBusy,
    isLoadingMore,
    hasNextPage,
    rateLimit,
    refetch,
    isCacheHit,
  } = useStargazers({
    repo,
    sort,
    dir,
    deepMode: deep,
    userToken,
  });

  const isRateLimitError = useMemo(() => {
    return error?.message?.toLowerCase().includes("rate limit") ?? false;
  }, [error]);

  const hasRepo = !!repo;
  const hasResults = stargazers.length > 0;

  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  useEffect(() => {
    if (!repo) return;
    setVisibleCount(INITIAL_VISIBLE);
  }, [repo]);

  const totalCount = sortedStargazers.length;
  const shownCount = Math.min(visibleCount, totalCount);
  const isPaginated = totalCount > INITIAL_VISIBLE;

  const handleAnalyze = () => {
    const parsed = repoSchema.safeParse(input.trim());
    if (!parsed.success || isBusy) return;
    navigate({
      search: (prev: SearchParams) => ({ ...prev, repo: parsed.data }),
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

  const showEmptyState = hasRepo && !hasResults && !isBusy && !isError;

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-slate-200 font-sans text-slate-900">
      <div
        className={`relative transition-all duration-700 ease-in-out ${!hasRepo && !hasResults ? "min-h-screen flex flex-col justify-center pb-40" : "pt-12 pb-8"}`}
      >
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="flex justify-center mb-6 gap-3">
            <a
              href="https://github.com/wy-luke/who-starred-my-repo"
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-4 py-1.5 text-sm font-medium text-slate-600 shadow-sm transition-all hover:bg-white hover:text-slate-900 hover:shadow-md hover:border-slate-300"
            >
              <Github className="size-4 text-slate-500 group-hover:text-slate-900 transition-colors" />
              <span>{t("starOnGithub")}</span>
            </a>
            <LanguageSwitch />
          </div>
          <h1
            onClick={handleGoHome}
            className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 mb-6 drop-shadow-sm cursor-pointer hover:text-slate-700 transition-colors"
          >
            {t("title")}
          </h1>
          <p className="text-lg md:text-xl text-slate-500 mb-10 max-w-lg mx-auto leading-relaxed font-light">
            {t("subtitle")}
          </p>

          <SearchForm
            input={input}
            onInputChange={setInput}
            onAnalyze={handleAnalyze}
            onClear={handleClear}
            isBusy={isBusy}
            hasResults={hasResults}
            deepMode={deep}
            onDeepModeChange={(checked) => {
              startTransition(() => {
                navigate({
                  search: (prev: SearchParams) => ({
                    ...prev,
                    deep: checked,
                  }),
                });
              });
            }}
            extraControls={
              <ApiKeyInput value={userToken} onChange={setUserToken} showRateLimitWarning={isRateLimitError} />
            }
          />

          {isError ? (
            <div className="mt-8 p-4 rounded-xl border border-red-100 bg-red-50 text-red-600 text-sm max-w-md mx-auto animate-in zoom-in-95 shadow-sm">
              <p className="font-bold mb-1">{t("analysisFailed")}</p>
              <p className="opacity-90">{error?.message || t("defaultError")}</p>
            </div>
          ) : null}

          {showEmptyState ? (
            <div className="mt-12 p-8 rounded-2xl border border-slate-200 bg-white shadow-sm max-w-md mx-auto text-center">
              <p className="text-slate-700 font-semibold text-lg">{t("noStargazersFound")}</p>
              <p className="text-slate-500 mt-2">{t("noStargazersDesc")}</p>
            </div>
          ) : null}
        </div>
      </div>

      {hasRepo && !hasResults && isBusy && !isError ? (
        <section className="max-w-360 mx-auto px-4 sm:px-6 pb-20">
          <div className="mt-12 rounded-2xl border border-slate-200 bg-white/70 backdrop-blur-sm shadow-sm p-10 flex flex-col items-center gap-4 text-slate-500">
            <Spinner className="size-10 text-slate-400" />
            <div className="text-sm font-semibold tracking-wide uppercase">{t("fetchingStargazers")}</div>
          </div>
        </section>
      ) : null}

      {hasResults ? (
        <section className="max-w-360 mx-auto px-4 sm:px-6 pb-20 animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-forwards">
          <SortControls
            sort={sort}
            dir={dir}
            deep={deep}
            totalCount={totalCount}
            shownCount={shownCount}
            isPaginated={isPaginated}
            isLoadingMore={isLoadingMore}
            hasNextPage={hasNextPage}
            isBusy={isBusy}
            hasResults={hasResults}
            onSortKeyChange={handleSortKeyChange}
            onToggleSortDir={toggleSortDir}
            rateLimit={rateLimit}
            onRefresh={refetch}
            isCacheHit={isCacheHit}
          />

          <StargazersGrid
            stargazers={sortedStargazers}
            visibleCount={visibleCount}
            onLoadMore={() => setVisibleCount((c) => c + PAGE_SIZE)}
            isBusy={isBusy}
            hasResults={hasResults}
          />
        </section>
      ) : null}
    </div>
  );
}
