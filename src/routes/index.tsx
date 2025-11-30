import { Button, Input } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { fetchRepoStargazers } from "@/api";
import type { Stargazer } from "@/types";
import StargazerCard from "../components/stargazer-card";

export const Route = createFileRoute("/")({ component: App });

function App() {
  const [repo, setRepo] = useState("");

  const { data: stargazers = [], refetch } = useQuery<Stargazer[]>({
    queryKey: ["stargazers"],
    queryFn: () => fetchRepoStargazers(repo),
    enabled: Boolean(repo),
    initialData: [],
  });

  return (
    <div
      className={`min-h-screen bg-linear-to-b from-slate-50 to-slate-100 ${
        stargazers.length === 0 ? "flex items-center" : ""
      }`}
    >
      <section className={`max-w-5xl mx-auto text-center ${stargazers.length === 0 ? "-mt-40" : "pt-10 pb-10"}`}>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">Who Starred My Repo</h1>
        <p className="mt-3 mb-6 text-slate-600">Find the big guy!</p>

        <div className="flex gap-3 items-center justify-center">
          <Input
            value={repo}
            onChange={(e) => setRepo(e.target.value)}
            className="max-w-md"
            placeholder="facebook/react"
          />
          <Button onClick={() => repo.trim() && refetch()} isDisabled={!repo.trim()}>
            Analyze
          </Button>
        </div>
      </section>

      {stargazers.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pb-16">
          <div className="flex items-center justify-between mb-4">
            <div className="text-slate-700 font-medium">Results ( Total {stargazers.length.toLocaleString()} )</div>
          </div>

          <div className="grid gap-4 grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 justify-items-center">
            {stargazers.map((g) => (
              <StargazerCard key={g.login} g={g} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
