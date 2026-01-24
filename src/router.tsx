import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { useEffect, useState } from "react";
import { LanguageProvider } from "@/i18n";

// Import the generated route tree
import { routeTree } from "./routeTree.gen";

const persister = createAsyncStoragePersister({
  storage: typeof window !== "undefined" ? window.localStorage : undefined,
  key: "stargazers-cache",
});

function QueryProvider({ queryClient, children }: { queryClient: QueryClient; children: React.ReactNode }) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }

  return (
    <PersistQueryClientProvider client={queryClient} persistOptions={{ persister, maxAge: 1000 * 60 * 60 * 1 }}>
      {children}
    </PersistQueryClientProvider>
  );
}

// Create a new router instance
export const getRouter = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        gcTime: 1000 * 60 * 60 * 1, // 1 hour
      },
    },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: "intent",
    Wrap: (props: { children: React.ReactNode }) => {
      return (
        <LanguageProvider>
          <QueryProvider queryClient={queryClient}>{props.children}</QueryProvider>
        </LanguageProvider>
      );
    },
  });

  setupRouterSsrQueryIntegration({ router, queryClient: queryClient });

  return router;
};
