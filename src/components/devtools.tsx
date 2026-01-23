import { useEffect, useState } from "react";

type DevtoolsModules = {
  TanStackDevtools: typeof import("@tanstack/react-devtools").TanStackDevtools;
  ReactQueryDevtoolsPanel: typeof import("@tanstack/react-query-devtools").ReactQueryDevtoolsPanel;
  TanStackRouterDevtoolsPanel: typeof import("@tanstack/react-router-devtools").TanStackRouterDevtoolsPanel;
};

export function Devtools() {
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
