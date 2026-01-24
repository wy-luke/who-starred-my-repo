import { ExternalLink, Key, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const STORAGE_KEY = "github-user-token";
const GITHUB_TOKEN_URL = "https://github.com/settings/tokens/new?scopes=public_repo&description=WhoStarredMyRepo";

export type ApiKeyInputProps = {
  value: string;
  onChange: (value: string) => void;
  showRateLimitWarning?: boolean;
};

export function ApiKeyInput({ value, onChange, showRateLimitWarning = false }: ApiKeyInputProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    if (showRateLimitWarning && !value) {
      setIsExpanded(true);
    }
  }, [showRateLimitWarning, value]);

  const handleSave = () => {
    const trimmed = inputValue.trim();
    onChange(trimmed);
    if (trimmed) {
      localStorage.setItem(STORAGE_KEY, trimmed);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const handleClear = () => {
    setInputValue("");
    onChange("");
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors"
      >
        <Key className="size-3.5" />
        <span>{isExpanded ? "Hide" : "Use your own GitHub token"}</span>
      </button>

      {(showRateLimitWarning || isExpanded) && (
        <div className="w-full mt-4">
          {showRateLimitWarning && !value && (
            <div className="max-w-lg mx-auto mb-3 p-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-700 text-sm animate-in fade-in">
              <p className="font-medium">⚠️ API rate limit reached</p>
              <p className="text-xs mt-1 opacity-80">Please use your own GitHub token to continue.</p>
            </div>
          )}

          {isExpanded && (
            <div className="max-w-lg mx-auto p-4 rounded-xl border border-slate-200 bg-white/80 backdrop-blur-sm shadow-sm animate-in fade-in slide-in-from-top-2">
              <div className="flex gap-2">
                <Input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onBlur={handleSave}
                  placeholder="ghp_xxxxxxxxxxxx"
                  className="flex-1 h-10 text-sm [-webkit-text-security:disc]"
                  autoComplete="off"
                  data-1p-ignore
                  data-lpignore="true"
                  spellCheck={false}
                />
                {value && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={handleClear}
                    className="size-10 text-slate-400 hover:text-red-500"
                    title="Clear token"
                  >
                    <X className="size-4" />
                  </Button>
                )}
              </div>

              <div className="mt-3 space-y-2 text-xs text-slate-500">
                <p>
                  🔒 Your token is stored locally and only used for API requests. It is never uploaded to our servers.
                </p>
                <a
                  href={GITHUB_TOKEN_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700 hover:underline"
                >
                  <span>Create a GitHub token</span>
                  <ExternalLink className="size-3" />
                </a>
              </div>

              {value && (
                <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-600">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  <span>Token saved</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

export function useUserToken() {
  const [token, setToken] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setToken(stored);
    }
  }, []);

  return [token, setToken] as const;
}
