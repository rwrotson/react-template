import type { QueryClient } from '@tanstack/react-query';
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
  type RouterHistory,
} from '@tanstack/react-router';

import { HomePage } from '@/pages/home';
import { NotFoundPage } from '@/pages/not-found';

import { RootLayout } from '../layouts/root-layout';
import { RouteError } from '../layouts/route-error';

/** Values available to route loaders and `beforeLoad`. */
export interface RouterContext {
  readonly queryClient: QueryClient;
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  errorComponent: RouteError,
  notFoundComponent: NotFoundPage,
});

const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage });

const notesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/notes',
  // Loaded on first visit (or on link hover with `defaultPreload: 'intent'`).
  component: lazyRouteComponent(() => import('@/pages/notes'), 'NotesPage'),
});

const routeTree = rootRoute.addChildren([homeRoute, notesRoute]);

/** Creates the application router; tests pass a memory history. */
export function createAppRouter(context: RouterContext, history?: RouterHistory) {
  return createRouter({
    routeTree,
    context,
    defaultPreload: 'intent',
    scrollRestoration: true,
    ...(history === undefined ? {} : { history }),
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
