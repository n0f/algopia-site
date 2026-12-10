import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createRequestHandler, renderRouterToString, RouterServer } from '@tanstack/react-router/ssr/server'
import { makeRouter } from './router'
import type { Page } from './site'

export async function render(path: Page) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  // The Web Request is a build-time object, not an outbound HTTP call.
  const request = new Request('https://n0f.github.io' + base + path)
  const handler = createRequestHandler({ request, createRouter: makeRouter })
  const response = await handler(({ responseHeaders, router }) => renderRouterToString({
    responseHeaders, router,
    children: <html><head /><body><div id="root" data-prerendered="true">
      <QueryClientProvider client={new QueryClient()}><RouterServer router={router} /></QueryClientProvider>
    </div></body></html>,
  }))
  if (!response.ok) throw new Error('SSR failed: ' + path)
  return response.text()
}
