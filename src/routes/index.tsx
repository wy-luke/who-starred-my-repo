import { type DefaultError, useInfiniteQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { type FetchRepoStargazersResponse, fetchRepoStargazers } from "@/api/graphql";
import StargazerCard from "@/components/stargazer-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import type { Stargazer } from "@/types";

export const Route = createFileRoute("/")({ component: App });

function App() {
  const [repo, setRepo] = useState("wy-luke/who-starred-my-repo");

  const {
    data: stargazers,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
  } = useInfiniteQuery<FetchRepoStargazersResponse, DefaultError, Stargazer[], [string, string], string | null>({
    queryKey: ["stargazers", repo],
    queryFn: ({ pageParam }) => {
      return fetchRepoStargazers(repo, undefined, pageParam);
    },
    enabled: false,
    initialData: {
      pages: [{ data: [], nextPageParam: null }],
      pageParams: [],
    },
    select: (d): Stargazer[] => d.pages.flatMap((p) => p.data),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextPageParam,
  });

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first.isIntersecting && hasNextPage && !isFetchingNextPage && repo.trim()) {
          fetchNextPage();
        }
      },
      { root: null, rootMargin: "0px", threshold: 0 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, repo, fetchNextPage]);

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
          <Input value={repo} onChange={(e) => setRepo(e.target.value)} className="w-80" placeholder="facebook/react" />
          <Button onClick={() => repo.trim() && refetch()} disabled={!repo.trim()}>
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

          {hasNextPage && (
            <div className="mt-6 flex flex-col items-center">
              <div ref={loadMoreRef} className="h-1 w-full" />
              <Button onClick={() => fetchNextPage()} disabled={isFetching}>
                {isFetchingNextPage ? "Loading more..." : "Load More"}
              </Button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
