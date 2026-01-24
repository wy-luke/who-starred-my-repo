import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, HeadContent, Scripts } from "@tanstack/react-router";
import { Analytics } from "@vercel/analytics/react";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { NotFound } from "@/components/404";
import { Devtools } from "@/components/devtools";
import { ErrorFallback } from "@/components/error-fallback";
import appCss from "../styles.css?url";
import reportWebVitals from "../utils/reportWebVitals";

interface MyRouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: "Who Starred My Repo",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "manifest",
        href: "/manifest.json",
      },
      {
        rel: "icon",
        href: "/star192.png",
      },
    ],
  }),

  shellComponent: RootDocument,
  notFoundComponent: NotFound,
});

function RootDocument({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (import.meta.env.PROD) return;
    reportWebVitals(console.log);
  }, []);

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <ErrorBoundary FallbackComponent={ErrorFallback}>{children}</ErrorBoundary>
        <Devtools />
        <Analytics />
        <Scripts />
      </body>
    </html>
  );
}
