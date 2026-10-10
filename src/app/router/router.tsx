import type { QueryClient } from '@tanstack/react-query';
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
  type RouterHistory,
} from '@tanstack/react-router';

import { type NoteRepository, noteQueries } from '@/entities/note';
import { HomePage } from '@/pages/home';
import { NotFoundPage } from '@/pages/not-found';
import { Spinner } from '@/shared/ui';

import { RootLayout } from '../layouts/root-layout';
import { RouteError } from '../layouts/route-error';

const APP_TITLE = 'React App';

/** `head` option that sets the document title; the deepest matched route wins. */
const title = (page?: string) => () => ({
  meta: [{ title: page === undefined ? APP_TITLE : `${page} · ${APP_TITLE}` }],
});

/** Values available to route loaders and `beforeLoad`; `App` fills it from the dependencies. */
export interface RouterContext {
  readonly queryClient: QueryClient;
  readonly noteRepository: NoteRepository;
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  errorComponent: RouteError,
  // Shown for `notFound()` thrown by loaders; unknown URLs match `notFoundRoute` below.
  notFoundComponent: NotFoundPage,
  head: title(),
});

const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage });

const notesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/notes',
  head: title('Notes'),
  // Starts the request in parallel with the page chunk. Errors are swallowed so that `NotesList`
  // shows them with a retry instead of the route error page.
  loader: async ({ context }) => {
    await context.queryClient
      .query(noteQueries.list(context.noteRepository))
      .catch(() => undefined);
  },
  // Loaded on first visit (or on link hover with `defaultPreload: 'intent'`).
  component: lazyRouteComponent(() => import('@/pages/notes'), 'NotesPage'),
});

const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '$',
  head: title('Page not found'),
  component: NotFoundPage,
});

const routeTree = rootRoute.addChildren([homeRoute, notesRoute, notFoundRoute]);

/** Creates the application router; tests pass a memory history. */
export function createAppRouter(context: RouterContext, history?: RouterHistory) {
  return createRouter({
    routeTree,
    context,
    defaultPreload: 'intent',
    defaultPendingComponent: () => <Spinner label="Loading page" />,
    scrollRestoration: true,
    ...(history === undefined ? {} : { history }),
  });
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
