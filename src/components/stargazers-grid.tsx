import StargazerCard from "@/components/stargazer-card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/i18n";
import type { StargazerWithInfluence } from "@/types";

export type StargazersGridProps = {
  stargazers: StargazerWithInfluence[];
  visibleCount: number;
  onLoadMore: () => void;
  isBusy: boolean;
  hasResults: boolean;
};

export function StargazersGrid({ stargazers, visibleCount, onLoadMore, isBusy, hasResults }: StargazersGridProps) {
  const visibleStargazers = stargazers.slice(0, Math.min(visibleCount, stargazers.length));
  const hasMore = stargazers.length > visibleCount;
  const t = useTranslation();

  return (
    <>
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

      {hasMore ? (
        <div className="mt-16 flex justify-center pb-10">
          <Button
            type="button"
            variant="outline"
            onClick={onLoadMore}
            disabled={isBusy && !hasResults}
            className="h-12 px-8 rounded-full border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 shadow-sm text-base font-semibold transition-all hover:shadow-md hover:-translate-y-1 bg-white"
          >
            {t("loadMoreStargazers")}
          </Button>
        </div>
      ) : null}
    </>
  );
}
