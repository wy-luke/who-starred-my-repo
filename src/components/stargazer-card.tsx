import dayjs from "dayjs";
import { BookMarked, CalendarDays, ExternalLink, Star, Trophy, Users } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useTranslation } from "@/i18n";
import type { Stargazer, StargazerWithInfluence } from "@/types";
import { fmtNum } from "@/utils/helper";

function Metric({
  icon,
  value,
  label,
  fullLabel,
}: {
  icon: ReactNode;
  value: string;
  label: string;
  fullLabel: string;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center text-center py-2 px-1 rounded-lg bg-slate-50/80 group-hover/card:bg-slate-100/80 transition-colors duration-300"
      role="group"
      aria-label={fullLabel}
    >
      <dt className="sr-only">{label}</dt>
      <div
        className="flex items-center justify-center gap-1.5 mb-1 text-slate-400 group-hover/card:text-slate-500"
        aria-hidden="true"
      >
        <span className="[&>svg]:size-3.5">{icon}</span>
      </div>
      <dd className="w-full">
        <div className="text-base font-bold tabular-nums text-slate-700 group-hover/card:text-slate-900 transition-colors truncate w-full">
          {value}
        </div>
        <div className="text-[10px] font-semibold text-slate-400 mt-0.5 truncate w-full" aria-hidden="true">
          {label}
        </div>
      </dd>
    </div>
  );
}

export default function StargazerCard({ s }: { s: Stargazer | StargazerWithInfluence }) {
  const displayName = s.name || s.login;
  const influence = "influence" in s ? s.influence : undefined;
  const t = useTranslation();

  return (
    <article className="h-full">
      <a
        href={`https://github.com/${s.login}`}
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full h-full group/card focus:outline-none"
        aria-labelledby={`stargazer-${s.login}`}
      >
        <Card className="h-full gap-0 py-0 overflow-hidden transition-all duration-300 ease-out hover:shadow-xl hover:-translate-y-1.5 hover:border-slate-300 border-slate-200 bg-white ring-offset-background group-focus-visible/card:ring-2 group-focus-visible/card:ring-ring group-focus-visible/card:ring-offset-2 relative">
          <div className="p-4">
            <header className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar className="size-10 border border-slate-100 shadow-sm transition-transform group-hover/card:scale-105">
                  <AvatarImage src={s.avatarUrl} alt="" aria-hidden="true" />
                  <AvatarFallback className="bg-slate-100 text-slate-500 font-medium text-sm">
                    {displayName[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <h3
                    id={`stargazer-${s.login}`}
                    className="truncate text-base font-bold text-slate-900 leading-tight mb-0.5 group-hover/card:text-primary transition-colors text-left"
                  >
                    {displayName}
                  </h3>
                  <div className="truncate text-xs text-slate-500 font-medium font-mono">@{s.login}</div>
                </div>
              </div>

              <ExternalLink className="size-3.5 text-slate-300 group-hover/card:text-slate-400 transition-colors opacity-0 group-hover/card:opacity-100 flex-shrink-0" />
            </header>

            <section aria-label="User statistics">
              <dl className={`grid gap-1.5 ${s.starsCount !== undefined ? "grid-cols-3" : "grid-cols-2"}`}>
                <Metric
                  icon={<Users />}
                  value={fmtNum(s.followersCount)}
                  label={t("followers")}
                  fullLabel={`${s.followersCount} ${t("followers")}`}
                />
                <Metric
                  icon={<BookMarked />}
                  value={fmtNum(s.publicReposCount)}
                  label={t("repos")}
                  fullLabel={`${s.publicReposCount} ${t("repos")}`}
                />
                {s.starsCount !== undefined && (
                  <Metric
                    icon={<Star />}
                    value={fmtNum(s.starsCount)}
                    label={t("stars")}
                    fullLabel={`${s.starsCount} ${t("stars")}`}
                  />
                )}
              </dl>
            </section>
          </div>

          <footer className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 group-hover/card:bg-slate-50 transition-colors duration-300 mt-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-400 group-hover/card:text-slate-500 whitespace-nowrap">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                <span>
                  {t("starredOn")} {dayjs(s.starredAt).format("MMM D, YYYY")}
                </span>
              </div>

              {influence !== undefined && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-1 text-[10px] text-slate-300 font-medium select-none group-hover/card:text-slate-500 transition-colors cursor-help">
                      <Trophy className="size-3" aria-hidden="true" />
                      <span aria-label={`Influence score: ${influence}`}>{fmtNum(influence)}</span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{t("influenceScore")}</p>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
          </footer>
        </Card>
      </a>
    </article>
  );
}
