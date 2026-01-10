import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, HeadContent, Scripts } from "@tanstack/react-router";
import { Analytics } from "@vercel/analytics/react";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { NotFound } from "@/components/404";
import appCss from "../styles.css?url";
import reportWebVitals from "../utils/reportWebVitals";

interface MyRouterContext {
  queryClient: QueryClient;
}

type DevtoolsModules = {
  TanStackDevtools: typeof import("@tanstack/react-devtools").TanStackDevtools;
  ReactQueryDevtoolsPanel: typeof import("@tanstack/react-query-devtools").ReactQueryDevtoolsPanel;
  TanStackRouterDevtoolsPanel: typeof import("@tanstack/react-router-devtools").TanStackRouterDevtoolsPanel;
};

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

function Devtools() {
  const [components, setComponents] = useState<DevtoolsModules | null>(null);

  useEffect(() => {
    if (!import.meta.env.DEV) return;

    let cancelled = false;

    (async () => {
      const [{ TanStackDevtools }, { ReactQueryDevtoolsPanel }, { TanStackRouterDevtoolsPanel }] = await Promise.all([
        import("@tanstack/react-devtools"),
        import("@tanstack/react-query-devtools"),
        import("@tanstack/react-router-devtools"),
      ]);

      if (cancelled) return;
      setComponents({ TanStackDevtools, ReactQueryDevtoolsPanel, TanStackRouterDevtoolsPanel });
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!import.meta.env.DEV || !components) return null;

  const { TanStackDevtools, ReactQueryDevtoolsPanel, TanStackRouterDevtoolsPanel } = components;

  return (
    <TanStackDevtools
      config={{
        position: "bottom-right",
      }}
      plugins={[
        {
          name: "Tanstack Router",
          render: <TanStackRouterDevtoolsPanel />,
        },
        {
          name: "Tanstack Query",
          render: <ReactQueryDevtoolsPanel />,
        },
      ]}
    />
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  useEffect(() => {
    reportWebVitals(console.log);
  }, []);

  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Devtools />
        <Scripts />
        <Analytics />
      </body>
    </html>
  );
}
