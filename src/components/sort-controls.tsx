import { ArrowDownUp, Info, Telescope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { sortKeySchema } from "@/schemas";
import type { SortKey, SortOrder } from "@/types";
import { fmtNum } from "@/utils/helper";

const SORT_LABELS: Record<SortKey, string> = {
  influence: "Influence Score",
  starredAt: "Starred Date",
  followers: "Followers Count",
  stars: "Stars Count",
  repos: "Repos Count",
};

export type SortControlsProps = {
  sort: SortKey;
  dir: SortOrder;
  deep: boolean;
  totalCount: number;
  shownCount: number;
  isPaginated: boolean;
  isLoadingMore: boolean;
  hasNextPage: boolean;
  isBusy: boolean;
  hasResults: boolean;
  onSortKeyChange: (key: SortKey) => void;
  onToggleSortDir: () => void;
};

export function SortControls({
  sort,
  dir,
  deep,
  totalCount,
  shownCount,
  isPaginated,
  isLoadingMore,
  hasNextPage,
  isBusy,
  hasResults,
  onSortKeyChange,
  onToggleSortDir,
}: SortControlsProps) {
  return (
    <div className="sticky top-4 z-20 bg-white/80 backdrop-blur-xl border border-slate-200/60 shadow-sm rounded-2xl p-4 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all supports-[backdrop-filter]:bg-white/60">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-600 pl-2">
        <div className="bg-slate-900 text-white px-3 py-1.5 rounded-full shadow-md shadow-slate-200">
          <span className="font-bold">{fmtNum(totalCount)}</span> Stargazers
        </div>
        {isPaginated && <span className="text-slate-400 border-l border-slate-300 pl-3">Showing top {shownCount}</span>}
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
        {deep && (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide px-2 py-1 rounded-md bg-indigo-100 text-indigo-600 border-l border-slate-300 ml-1 cursor-help">
                <Telescope className="size-3" />
                Deep Analysis
              </span>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Fetches star counts for each user's repositories
            </TooltipContent>
          </Tooltip>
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
        <Select value={sort} onValueChange={(v) => onSortKeyChange(sortKeySchema.parse(v))}>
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
          onClick={onToggleSortDir}
          disabled={isBusy && !hasResults}
          className="size-10 rounded-xl border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-sm"
          title={dir === "asc" ? "Ascending" : "Descending"}
        >
          <ArrowDownUp className={`size-4 transition-transform duration-300 ${dir === "asc" ? "rotate-180" : ""}`} />
        </Button>
      </div>
    </div>
  );
}
