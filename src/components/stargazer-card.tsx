import { Avatar, Card, Separator } from "@heroui/react";
import dayjs from "dayjs";
import { Star, Users } from "lucide-react";
import type { Stargazer } from "@/types";

export default function StargazerCard({ s }: { s: Stargazer }) {
  return (
    <Card className="w-56 flex flex-col items-center justify-center">
      <Avatar className="size-12">
        <Avatar.Image src={s.avatarUrl} />
        <Avatar.Fallback className="text-xs">{s.login}</Avatar.Fallback>
      </Avatar>

      <div className="text-xl font-medium text-slate-900">@{s.login}</div>
      <div className="text-xl font-medium text-slate-900">@{s.login}</div>

  <div className="text-sm text-slate-700 flex flex-col justify-center items-center gap-1">
        {s.followersCount ? (
          <div className="flex items-center justify-center gap-1 ">
            <Users className="size-4" />
            <span>{s.followersCount} Followers</span>
          </div>
        ) : (
          ""
        )}

        {s.starsCount ? (
          <div className="flex items-center justify-center gap-1">
            <Star className="size-4" />
            <span>{s.starsCount} Stars</span>
          </div>
        ) : (
          ""
        )}
      </div>

      <Separator />

      <div className="text-xs text-slate-500">Starred at {dayjs(s.starredAt).format("YYYY-MM-DD")}</div>
    </Card>
  );
}
