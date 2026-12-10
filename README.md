# Algopia

Algopia's bilingual channel site, served as static files at
[GitHub Pages](https://n0f.github.io/algopia-site/). No server, account, tracking
embed or YouTube API key is used by the site.

## Development

Use Node.js 24 and the pnpm version pinned in `package.json`:

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
pnpm lint
pnpm build
pnpm exec vp preview --port 4317
# In another terminal, with Chrome installed:
pnpm test:browser
```

- React and TypeScript implement the shared Japanese and English presentation.
- Tailwind handles utility styles alongside the mobile-tested channel layout in
  `src/style-mobile.css`.
- TanStack Router owns navigation, language switching and history. All six
  established URLs are also generated as real HTML files, so a hard refresh,
  a crawler, or a browser with JavaScript disabled reaches the right page.
- TanStack Query reads and caches the same-origin film catalog. The build
  embeds its current snapshot as a fallback; the visitor needs no YouTube API.
- VoidZero's open-source Vite+ toolchain provides Vite/Rolldown builds and
  Oxc-based linting. There is no new hosting or paid build service.

Content: `src/catalog.json` (featured film), `src/pages.json` (metadata),
`src/legal.json` (policy and terms). The branding images and OFL font notices
are in `public/assets/`. The Baskerville and Helvetica Neue brand lettering
uses images of the actual glyphs, not redistributed Apple font files.

## Publishing

`main` holds the source. GitHub Pages publishes the root of `gh-pages`, which
contains only the built site. The legacy CSS routes remain available to clients
with a cached older HTML response. The publishing command below verifies the
build and pushes a fast-forward update from a separate temporary checkout:

```sh
pnpm lint
pnpm build
sh scripts/publish-pages.sh
```

Verify that the latest GitHub Pages build has completed and that the root,
`en.html`, and both language versions of the privacy policy and terms return
HTTP 200. For a rollback use an ordinary revert or republish a previously
tested source revision; do not force-push. No separate Actions workflow or
artifact storage is required.
