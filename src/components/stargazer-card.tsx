import dayjs from "dayjs";
import { BookMarked, CalendarDays, ExternalLink, Star, Trophy, Users } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Stargazer, StargazerWithInfluence } from "@/types";
import { fmtNum } from "@/utils/helper";

function Metric({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-2 px-1 rounded-lg bg-slate-50/80 group-hover:bg-slate-100/80 transition-colors duration-300">
      <div className="flex items-center justify-center gap-1.5 mb-1 text-slate-400 group-hover:text-slate-500">
        <span className="[&>svg]:size-3.5">{icon}</span>
      </div>
      <div className="text-sm font-bold tabular-nums text-slate-700 group-hover:text-slate-900 transition-colors truncate w-full">
        {value}
      </div>
      <div className="text-[10px] font-semibold text-slate-400 mt-0.5 truncate w-full">{label}</div>
    </div>
  );
}

export default function StargazerCard({ s }: { s: Stargazer | StargazerWithInfluence }) {
  const displayName = s.name || s.login;
  const influence = "influence" in s ? s.influence : undefined;

  return (
    <a
      href={`https://github.com/${s.login}`}
      target="_blank"
      rel="noopener noreferrer"
      className="block w-full h-full group focus:outline-none"
    >
      <Card className="h-full gap-0 py-0 overflow-hidden transition-all duration-300 ease-out hover:shadow-xl hover:-translate-y-1.5 hover:border-slate-300 border-slate-200 bg-white ring-offset-background group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 relative">
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-5">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar className="size-12 border border-slate-100 shadow-sm transition-transform group-hover:scale-105">
                <AvatarImage src={s.avatarUrl} alt={`${displayName} avatar`} />
                <AvatarFallback className="bg-slate-100 text-slate-500 font-medium">
                  {displayName[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <div className="truncate text-base font-bold text-slate-900 leading-tight mb-0.5 group-hover:text-primary transition-colors">
                  {displayName}
                </div>
                <div className="truncate text-sm text-slate-500 font-medium font-mono">@{s.login}</div>
              </div>
            </div>

            <ExternalLink className="size-4 text-slate-300 group-hover:text-slate-400 transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0" />
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <Metric icon={<Users />} value={fmtNum(s.followersCount)} label="Followers" />
            <Metric icon={<BookMarked />} value={fmtNum(s.publicReposCount)} label="Repos" />
            <Metric icon={<Star />} value={fmtNum(s.starsCount)} label="Stars" />
          </div>
        </div>

        <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 group-hover:bg-slate-50 transition-colors duration-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400 group-hover:text-slate-500 whitespace-nowrap">
              <CalendarDays className="size-3.5" />
              <span>Starred at {dayjs(s.starredAt).format("MMM D, YYYY")}</span>
            </div>

            {influence !== undefined && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1 text-[10px] text-slate-300 font-medium cursor-help select-none hover:text-slate-500 transition-colors">
                    <Trophy className="size-3" />
                    <span>{fmtNum(influence)}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="top">
                  <div className="text-xs">
                    <p className="font-semibold mb-1">Influence Score: {influence}</p>
                    <p className="opacity-90 leading-tight text-[10px] text-slate-200">
                      Calculated based on followers (50%), <br />
                      owner stars (25%), collab stars (20%), <br />
                      and public repos (5%).
                    </p>
                  </div>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>
      </Card>
    </a>
  );
}
