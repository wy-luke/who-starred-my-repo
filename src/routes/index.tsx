import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { fetchAllRepoStargazers, repoSchema } from "@/api/graphql";
import StargazerCard from "@/components/stargazer-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import type { Stargazer } from "@/types";
import { computeInfluenceScore } from "@/utils/influence";

const stargazersQueryOptions = (repo: string) => ({
  queryKey: ["stargazers", repo] as const,
  queryFn: () => fetchAllRepoStargazers(repo),
});

export const Route = createFileRoute("/")({
  validateSearch: (search) => {
    const parsed = z
      .object({
        repo: z.string().trim().optional(),
      })
      .safeParse(search);

    if (!parsed.success) return {};

    const repo = parsed.data.repo;
    if (!repo) return {};

    if (!repoSchema.safeParse(repo).success) return {};

    return { repo };
  },
  loaderDeps: ({ search }) => ({ repo: search.repo ?? "" }),
  loader: async ({ context, deps }) => {
    const repo = deps.repo;
    if (!repo) return;
    await context.queryClient.ensureQueryData<Stargazer[]>(stargazersQueryOptions(repo));
  },
  component: App,
});

function App() {
  const { repo = "" } = Route.useSearch();
  const navigate = Route.useNavigate();

  const [input, setInput] = useState(repo);
  useEffect(() => {
    setInput(repo);
  }, [repo]);

  const { data: stargazers = [], isFetching } = useQuery({
    ...stargazersQueryOptions(repo),
    enabled: !!repo,
    select: (d: Stargazer[]): (Stargazer & { influenceScore?: number })[] => {
      return d.map((s) => ({ ...s, influenceScore: computeInfluenceScore(s) }));
    },
  });

  const parsedRepo = useMemo(() => repoSchema.safeParse(input), [input]);

  const handleAnalyze = () => {
    if (!parsedRepo.success || isFetching) return;
    navigate({ search: (prev) => ({ ...prev, repo: parsedRepo.data }) });
  };

  return (
    <div
      className={`min-h-screen bg-linear-to-b from-slate-50 to-slate-100 ${
        stargazers.length === 0 ? "flex items-center" : ""
      }`}
    >
      <section className={`max-w-5xl mx-auto text-center ${stargazers.length === 0 ? "-mt-40" : "pt-10 pb-10"}`}>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">Who Starred My Repo</h1>
        <p className="mt-3 mb-6 text-slate-600">Find the hidden guru!</p>

        <div className="flex gap-3 items-center justify-center">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAnalyze();
              }
            }}
            className="w-80"
            placeholder="wy-luke/who-starred-my-repo"
          />
          <Button onClick={handleAnalyze} disabled={!parsedRepo.success || isFetching}>
            Analyze
          </Button>
        </div>
      </section>

      {stargazers.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pb-16">
          <Separator className="mb-6" />

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 justify-items-center items-center">
            {stargazers.map((s, index) => (
              <StargazerCard key={`${s.login}-${index}`} s={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
