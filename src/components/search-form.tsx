import { Search, Telescope, X } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { repoSchema } from "@/schemas";

export type SearchFormProps = {
  input: string;
  onInputChange: (value: string) => void;
  onAnalyze: () => void;
  onClear: () => void;
  isBusy: boolean;
  hasResults: boolean;
  deepMode: boolean;
  onDeepModeChange: (value: boolean) => void;
  extraControls?: React.ReactNode;
};

export function SearchForm({
  input,
  onInputChange,
  onAnalyze,
  onClear,
  isBusy,
  hasResults,
  deepMode,
  onDeepModeChange,
  extraControls,
}: SearchFormProps) {
  const normalizedInput = useMemo(() => input.trim(), [input]);
  const parsedRepo = useMemo(() => repoSchema.safeParse(normalizedInput), [normalizedInput]);
  const showValidationError = normalizedInput.length > 0 && !parsedRepo.success;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (parsedRepo.success && !isBusy) {
        onAnalyze();
      }
    }
  };

  return (
    <>
      <div className="relative max-w-lg mx-auto group z-10">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="size-5 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
        </div>
        <Input
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isBusy}
          className="w-full pl-12 h-14 text-lg bg-white shadow-xl shadow-slate-200/60 border-slate-200 focus:border-slate-400 rounded-2xl transition-all focus:ring-4 focus:ring-slate-100"
          placeholder="e.g. facebook/react"
          aria-label="Repository"
          aria-invalid={showValidationError}
          autoComplete="off"
        />
        <div className="absolute inset-y-0 right-2 flex items-center gap-1">
          {input.length > 0 && !isBusy && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onClear}
              className="size-9 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 mr-1"
              title="Clear"
            >
              <X className="size-4" />
            </Button>
          )}
          <Button
            onClick={onAnalyze}
            disabled={!parsedRepo.success || isBusy}
            className="h-10 px-5 rounded-xl font-bold shadow-sm transition-all bg-slate-900 hover:bg-slate-800 text-white"
          >
            {isBusy && !hasResults ? <Spinner className="mr-2" /> : null}
            Analyze
          </Button>
        </div>
      </div>

      <div className="mt-5 max-w-lg mx-auto flex flex-wrap items-center justify-between">
        <Tooltip>
          <TooltipTrigger asChild>
            <label className="inline-flex items-center gap-3 cursor-pointer select-none group">
              <Switch checked={deepMode} onCheckedChange={onDeepModeChange} disabled={isBusy} />
              <div className="flex items-center gap-1.5">
                <Telescope
                  className={`size-4 transition-colors ${deepMode ? "text-indigo-500" : "text-slate-400 group-hover:text-slate-500"}`}
                />
                <span
                  className={`text-sm font-medium transition-colors ${deepMode ? "text-slate-700" : "text-slate-500 group-hover:text-slate-600"}`}
                >
                  Deep Analysis
                </span>
                {deepMode && (
                  <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-600">
                    ON
                  </span>
                )}
              </div>
            </label>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="p-3 max-w-64">
            <div className="space-y-1.5">
              <p className="font-semibold text-xs text-white">{deepMode ? "Deep Analysis Mode" : "Normal Mode"}</p>
              <p className="text-[11px] text-slate-400">
                {deepMode
                  ? "Fetches star counts for each user's repositories. More accurate data, but slower due to higher query volume."
                  : "Fetches follower and repository counts only (no star counts). Fast and lightweight."}
              </p>
            </div>
          </TooltipContent>
        </Tooltip>
        {extraControls}
      </div>

      {showValidationError ? (
        <div className="mt-4 text-sm font-medium text-red-500 animate-in fade-in slide-in-from-top-1">
          Please enter a valid repo format (owner/name)
        </div>
      ) : null}
    </>
  );
}
