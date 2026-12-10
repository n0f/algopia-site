import { readFile, writeFile } from 'node:fs/promises'
import { render } from '../.ssg/prerender.js'

const targets = ['index', 'en', 'privacy', 'privacy-en', 'terms', 'terms-en']
for (const name of targets) {
  const file = new URL('../dist/' + name + '.html', import.meta.url)
  const hydratedHtml = await render(name === 'index' ? '/' : '/' + name + '.html')
  const head = hydratedHtml.match(/<head>([\s\S]*?)<\/head>/)?.[1]
  const body = hydratedHtml.match(/<body>([\s\S]*?)<\/body>/)?.[1]
  if (head === undefined || !body?.includes('id="main"')) throw new Error('Prerender failed: ' + name)
  const template = await readFile(file, 'utf8')
  const anchor = '<div id="root"></div>'
  if (!template.includes(anchor)) throw new Error('Missing root: ' + name)
  await writeFile(file, template
    .replace('</head>', () => head + '\n</head>')
    .replace(anchor, () => body))
}
