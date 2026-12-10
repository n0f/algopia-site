import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createRootRoute, createRoute, createRouter, Outlet, RouterProvider, Scripts,
} from '@tanstack/react-router'
import type { RouterHistory } from '@tanstack/react-router'
import { Site } from './site'
import type { Page } from './site'

const root = createRootRoute({
  component: () => <><Outlet /><Scripts /></>,
  notFoundComponent: () => <main className="wrap"><h1>Page not found</h1><a href={import.meta.env.BASE_URL}>Algopia</a></main>,
})
function physicalPage<T extends Page | '/index.html'>(path: T, page: Page) {
  return createRoute({ getParentRoute: () => root, path, component: () => <Site page={page} /> })
}

const tree = root.addChildren([
  physicalPage('/', '/'),
  physicalPage('/index.html', '/'),
  physicalPage('/en.html', '/en.html'),
  physicalPage('/privacy.html', '/privacy.html'),
  physicalPage('/privacy-en.html', '/privacy-en.html'),
  physicalPage('/terms.html', '/terms.html'),
  physicalPage('/terms-en.html', '/terms-en.html'),
])

export const makeRouter = (history?: RouterHistory) => createRouter({
  routeTree: tree,
  basepath: import.meta.env.BASE_URL,
  defaultPreload: 'intent',
  scrollRestoration: true,
  history,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof makeRouter>
  }
}

export function App({router, queryClient}: {router: ReturnType<typeof makeRouter>; queryClient: QueryClient}) {
  return <QueryClientProvider client={queryClient}><RouterProvider router={router} /></QueryClientProvider>
}
