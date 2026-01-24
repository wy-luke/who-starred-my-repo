import { Search, X } from "lucide-react";
import { useMemo } from "react";
import { repoSchema } from "@/api/graphql";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export type SearchFormProps = {
  input: string;
  onInputChange: (value: string) => void;
  onAnalyze: () => void;
  onClear: () => void;
  isBusy: boolean;
  hasResults: boolean;
};

export function SearchForm({ input, onInputChange, onAnalyze, onClear, isBusy, hasResults }: SearchFormProps) {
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

      {showValidationError ? (
        <div className="mt-4 text-sm font-medium text-red-500 animate-in fade-in slide-in-from-top-1">
          Please enter a valid repo format (owner/name)
        </div>
      ) : null}
    </>
  );
}
