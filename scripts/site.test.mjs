import test from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'

const origin = 'https://n0f.github.io/algopia-site/'
const dist = new URL('../dist/', import.meta.url)
const pages = ['index', 'en', 'privacy', 'privacy-en', 'terms', 'terms-en']
const assetPattern = /(?:src|href)="([^"]+)"/g
for (const page of pages) {
  test(page + ' has a complete static page and working local assets', async () => {
    const doc = await readFile(new URL(page + '.html', dist), 'utf8')
    assert.match(doc, /<main id="main"/)
    assert.doesNotMatch(doc, /<div id="root"><\/div>/)
    assert.match(doc, /<script[^>]+src="\/algopia-site\/assets\/.+?\.js"/)
    assert.match(doc, /<title>[^<]+<\/title>/)
    for (const match of doc.matchAll(assetPattern)) {
      const href = match[1].replaceAll('&amp;', '&')
      if (href.startsWith('#') || href.startsWith('mailto:')) continue
      const url = new URL(href, origin)
      if (url.origin !== new URL(origin).origin) continue
      assert.ok(url.pathname.startsWith('/algopia-site/'), href)
      const path = url.pathname.slice('/algopia-site/'.length) || 'index.html'
      await access(new URL(path, dist))
    }
  })
}
test('both home pages carry the verified mobile branding and current film without JS', async () => {
  for (const page of ['index','en']) {
    const doc = await readFile(new URL(page + '.html', dist), 'utf8')
    assert.match(doc, /wordmark-baskerville\.png/)
    assert.match(doc, /series-title-baskerville\.png/)
    assert.match(doc, /MJT2momApaE/)
    assert.match(doc, /<h2[^>]+featured-title/)
    assert.match(doc, /lang="(?:ja|en)"/)
    assert.doesNotMatch(doc, /<iframe/)
  }
  assert.match(await readFile(new URL('en.html', dist), 'utf8'), /tagline-helvetica-neue\.png/)
})
test('public privacy terms preserve the submitted material without a server', async () => {
  for (const page of ['privacy','privacy-en','terms','terms-en']) {
    const doc = await readFile(new URL(page + '.html', dist), 'utf8')
    assert.match(doc, /info@node-link\.com/)
    assert.match(doc, /Algopia Publishing CLI/)
    assert.match(doc, /2026/)
  }
  assert.match(await readFile(new URL('privacy-en.html', dist), 'utf8'), /policies\.google\.com\/privacy/)
})
