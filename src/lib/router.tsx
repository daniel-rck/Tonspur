import { createBrowserRouter } from "react-router-dom";
import { ROUTES } from "./routes.ts";
import { NotFound } from "./routing/NotFound.tsx";
import { RouteError } from "./routing/RouteError.tsx";
import { RouteFallback } from "./routing/RouteFallback.tsx";

// One page and no shell, so there is no root layout route.
export const router = createBrowserRouter([
  {
    path: ROUTES.home,
    ErrorBoundary: RouteError,
    HydrateFallback: RouteFallback,
    lazy: async () => {
      const { GamePage } = await import("../features/game/GamePage.tsx");
      return { Component: GamePage };
    },
  },
  { path: "*", Component: NotFound },
]);
