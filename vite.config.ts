import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const pages = ['index', 'en', 'privacy', 'privacy-en', 'terms', 'terms-en']

export default defineConfig(({ isSsrBuild }) => ({
  base: '/algopia-site/',
  plugins: [react(), tailwind()],
  build: {
    // Explicit Safari target: some visitors open the site in iOS in-app WebViews.
    target: ['safari17', 'chrome108', 'firefox115'],
    cssTarget: 'safari17',
    assetsInlineLimit: 0,
    ...(isSsrBuild ? {} : {
      rolldownOptions: { input: Object.fromEntries(pages.map((page) => [page, resolve(page + '.html')])) },
    }),
  },
}))
