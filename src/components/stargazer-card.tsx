import { Avatar, Card, Separator } from "@heroui/react";
import type { Stargazer } from "@/types";

export default function StargazerCard({ g }: { g: Stargazer }) {
  return (
    <Card className="max-w-48 flex flex-col items-center justify-center">
      <Avatar className="size-16">
        <Avatar.Image src={g.avatarUrl} />
        <Avatar.Fallback className="text-xs">{g.name}</Avatar.Fallback>
      </Avatar>

      <div className="text-xl font-medium text-slate-900">{g.name}</div>

      <div className="text-sm flex items-center gap-2 w-full">
        <div className="flex-1 text-center">{g.followers} Followers</div>
        <Separator orientation="vertical" />
        <div className="flex-1 text-center">{g.totalStars} Stars</div>
      </div>
    </Card>
  );
}
