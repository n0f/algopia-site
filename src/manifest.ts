import { queryOptions } from '@tanstack/react-query'
import embeddedCatalog from './catalog.json'
import catalogUrl from './catalog.json?url'

type Catalog = typeof embeddedCatalog

export const featuredQuery = queryOptions({
  queryKey: ['catalog', 'v1'],
  initialData: embeddedCatalog,
  staleTime: 5 * 60 * 1000,
  refetchOnMount: 'always',
  refetchOnWindowFocus: false,
  retry: false,
  queryFn: async ({ signal }): Promise<Catalog> => {
    const response = await fetch(catalogUrl, { signal })
    if (!response.ok) throw new Error('Film catalog unavailable')
    const data: Catalog = await response.json()
    const validLink = (value: string) => new URL(value).origin === 'https://www.youtube.com'
    const validAsset = (value: string) => /^assets\/[a-z0-9.-]+\.(png|webp)$/.test(value)
    if (!validLink(data.channel) || !validLink(data.featured.href)
        || !validAsset(data.featured.cover) || !validAsset(data.featured.headingArtwork)
        || typeof data.featured.title !== 'string'
        || ![data.featured.ja, data.featured.en].every(
          (locale) => [locale.alt, locale.caption, locale.description].every((value) => typeof value === 'string'),
        )) throw new Error('Unexpected film catalog')
    return data
  },
})
