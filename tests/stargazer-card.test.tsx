import { render, screen } from "@testing-library/react";
import type * as React from "react";
import { describe, expect, it, vi } from "vitest";

import type { Stargazer, StargazerWithInfluence } from "@/types";

vi.mock("@/components/ui/avatar", () => ({
  Avatar: ({ children, ...props }: { children?: React.ReactNode }) => <div {...props}>{children}</div>,
  AvatarImage: (props: React.ImgHTMLAttributes<HTMLImageElement>) => <img {...props} />,
  AvatarFallback: ({ children, ...props }: { children?: React.ReactNode }) => <div {...props}>{children}</div>,
}));

vi.mock("@/components/ui/card", () => ({
  Card: ({ children, ...props }: { children?: React.ReactNode }) => <div {...props}>{children}</div>,
}));

vi.mock("@/components/ui/tooltip", () => ({
  Tooltip: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
  TooltipTrigger: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
  TooltipContent: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
}));

describe("StargazerCard", () => {
  it("renders name/login/stats/date and github link", async () => {
    const { default: StargazerCard } = await import("@/components/stargazer-card");

    const s: Stargazer = {
      login: "alice",
      name: "Alice",
      avatarUrl: "https://example.com/a.png",
      starredAt: "2020-01-01T00:00:00Z",
      followersCount: 1200,
      starsCount: 12,
      ownerStarsCount: 0,
      collabStarsCount: 0,
      publicReposCount: 3,
    };

    render(<StargazerCard s={s} />);

    const link = screen.getByRole("link", { name: "Alice" });
    expect(link.getAttribute("href")).toBe("https://github.com/alice");
    expect(screen.getByText("@alice")).toBeTruthy();

    expect(screen.getByLabelText("1200 Followers")).toBeTruthy();
    expect(screen.getByLabelText("3 Repositories")).toBeTruthy();
    expect(screen.getByLabelText("12 Stars")).toBeTruthy();

    expect(screen.getByText("1.2K")).toBeTruthy();
    expect(screen.getByText("3")).toBeTruthy();
    expect(screen.getByText("12")).toBeTruthy();

    expect(screen.getByText("Starred on Jan 1, 2020")).toBeTruthy();

    expect(screen.queryByLabelText(/Influence score:/)).toBeNull();
  });

  it("shows influence when provided", async () => {
    const { default: StargazerCard } = await import("@/components/stargazer-card");

    const s: StargazerWithInfluence = {
      login: "bob",
      name: "",
      avatarUrl: "https://example.com/b.png",
      starredAt: "2020-02-02T00:00:00Z",
      followersCount: 0,
      starsCount: 0,
      ownerStarsCount: 0,
      collabStarsCount: 0,
      publicReposCount: 0,
      influence: 0.6,
    };

    render(<StargazerCard s={s} />);

    expect(screen.getByRole("link", { name: "bob" })).toBeTruthy();
    expect(screen.getByLabelText("Influence score: 0.6")).toBeTruthy();
  });
});
