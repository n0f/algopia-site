import assert from 'node:assert/strict'
import { chromium, devices, webkit } from '@playwright/test'

const site = process.env.SITE_URL ?? 'http://127.0.0.1:4317/algopia-site/'
const browser = process.env.SITE_ENGINE === 'webkit'
  ? await webkit.launch()
  : await chromium.launch({ channel: 'chrome' })
const linkSequence = [
  ['プライバシー', 'privacy.html', 'ja'],
  ['English', 'privacy-en.html', 'en'],
  ['Terms', 'terms-en.html', 'en'],
  ['Home', 'en.html', 'en'],
]
try {
  for (const width of [320, 390, 1440]) {
    const context = await browser.newContext({
      ...(width < 600 ? devices['iPhone SE'] : {}),
      viewport: { width, height: width < 600 ? 667 : 900 },
    })
    try {
      const page = await context.newPage()
      const errors = []
      let documents = 0
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
      page.on('request', (request) => { if (request.resourceType() === 'document') documents++ })
      const catalog = page.waitForResponse((res) => /\/catalog-[^/]+\.json$/.test(new URL(res.url()).pathname) && res.ok())
      await page.goto(site, { waitUntil: 'networkidle' })
      await catalog
      await page.locator('main h1 img').waitFor()
      const layout = await page.evaluate(() => ({
        width: document.documentElement.clientWidth,
        scroll: document.documentElement.scrollWidth,
        mainMark: document.querySelector('.hero-mark').getBoundingClientRect().bottom,
        firstScreen: window.innerHeight,
        wordmark: document.querySelector('main h1 img').naturalWidth,
      }))
      assert.equal(layout.scroll, layout.width, 'horizontal page overflow')
      assert.ok(layout.wordmark > 0, 'brand wordmark loaded')
      if (width < 600) assert.ok(layout.mainMark < layout.firstScreen, 'brand mark fits the first screen')
      for (const [label, path, lang] of linkSequence) {
        await page.locator('header').getByRole('link', { name: label, exact: true }).click()
        await page.waitForURL(new URL(path, site).href)
        await page.locator(`html[lang="${lang}"] main h1`).waitFor()
        assert.ok(await page.locator('header [aria-current="page"]').count(), 'active navigation')
      }
      assert.equal(documents, 1, 'TanStack transitions did not reload the document')
      await page.locator('h2#featured-title img').waitFor()
      assert.deepEqual(errors, [])
      console.log(`PASS ${width}px: layout, catalog, hydration, client routes, locale, no errors`)
    } finally { await context.close() }
  }
  const noJs = await browser.newContext({ javaScriptEnabled: false })
  try {
    const page = await noJs.newPage()
    for (const path of ['', 'en.html', 'privacy.html', 'privacy-en.html', 'terms.html', 'terms-en.html']) {
      assert.equal((await page.goto(new URL(path, site).href)).status(), 200)
      await page.locator('main h1').waitFor()
    }
    console.log('PASS: all six direct routes contain HTML without JavaScript')
  } finally { await noJs.close() }
} finally { await browser.close() }
