import dayjs from "dayjs";
import { BookMarked, CalendarDays, Star, Users } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import type { Stargazer } from "@/types";
import { fmtNum } from "@/utils/helper";

function Metric({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <div className="flex flex-col items-start justify-center">
      <div className="flex items-center justify-center gap-1">
        <span className="[&>svg]:size-3">{icon}</span>
        <div className="text-base font-semibold tabular-nums text-foreground">{value}</div>
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

export default function StargazerCard({ s }: { s: Stargazer }) {
  return (
    <Card className="w-65 gap-0 py-0">
      <div className="px-4 pt-3 pb-2">
        <div className="flex items-center gap-4">
          <Avatar className="size-10">
            <AvatarImage src={s.avatarUrl} alt={`${s.name} avatar`} />
            <AvatarFallback>{s.name[0]}</AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <div className="truncate text-xl font-semibold tracking-tight text-foreground">{s.name}</div>
            <div className="truncate text-sm text-muted-foreground">@{s.login}</div>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-2">
          <Metric icon={<Users />} value={fmtNum(s.followersCount)} label="Followers" />
          <Metric icon={<BookMarked />} value={fmtNum(s.publicReposCount)} label="All Repos" />
          <Metric icon={<Star />} value={fmtNum(s.starsCount)} label="All Stars" />
        </div>
      </div>

      <div className="border-t bg-muted/40 px-6 py-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="h-4 w-4" />
          <span>Starred on {dayjs(s.starredAt).format("MMM D, YYYY")}</span>
        </div>
      </div>
    </Card>
  );
}
