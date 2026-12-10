import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterClient } from '@tanstack/react-router/ssr/client'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App, makeRouter } from './router'
import './app.css'

async function start() {
  const element = document.getElementById('root')
  if (!element) return
  const router = makeRouter()
  const queryClient = new QueryClient()
  if (element.dataset.prerendered === 'true') {
    hydrateRoot(element, <QueryClientProvider client={queryClient}><RouterClient router={router} /></QueryClientProvider>)
    return
  }
  await router.load()
  createRoot(element).render(<App router={router} queryClient={queryClient} />)
}

void start()
