import { Fragment, useEffect } from 'react'
import { Link as RouterLink } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { featuredQuery } from './manifest'
import copy from './legal.json'
import meta from './pages.json'

export type Page = keyof typeof meta
type Locale = 'ja' | 'en'
type LegalPage = keyof typeof copy
const metadata: Record<Page, {lang: string; title: string; description: string; alternate: string}> = meta
const base = import.meta.env.BASE_URL
const asset = (name: string) => base + name
const jaPath = { home: '/', privacy: '/privacy.html', terms: '/terms.html' } as const
const enPath = { home: '/en.html', privacy: '/privacy-en.html', terms: '/terms-en.html' } as const

const labels = {
  ja: {
    skip: '本文へ', mainNav: 'メインメニュー', footerNav: 'サイト情報', home: 'トップ', films: '映像',
    privacy: 'プライバシー', terms: '利用規約', alternate: 'English', introType: 'アルゴリズムの映像作品',
    channel: 'YouTubeで見る', featured: 'シリーズ作品', watch: 'YouTubeで本編を見る',
    publishing: '公開とデータの扱い', policy: 'プライバシーポリシー',
    dataNote: '動画の公開ツールは運営者専用です。このサイトの閲覧に登録やGoogleアカウントの接続は必要ありません。',
  },
  en: {
    skip: 'Skip to content', mainNav: 'Main navigation', footerNav: 'Site information', home: 'Home', films: 'Films',
    privacy: 'Privacy', terms: 'Terms', alternate: '日本語', introType: 'Original algorithm films',
    channel: 'Visit the YouTube channel', featured: 'Featured series', watch: 'Watch the full film on YouTube',
    publishing: 'Publishing and data', policy: 'Privacy Policy',
    dataNote: 'The publishing tool is for the channel owner. This site does not require an account or a Google connection.',
  },
} as const

function isPage(path: string): path is Page {
  return Object.hasOwn(meta, path)
}

function Wordmark({ hero = false }: {hero?: boolean}) {
  return <img className={hero ? undefined : 'brand-wordmark'} src={asset('assets/wordmark-baskerville.png')}
    width={837} height={251} alt="Algopia" />
}

function MainNav({lang, page, footer = false}: {lang: Locale; page: Page; footer?: boolean}) {
  const t = labels[lang]
  const urls = lang === 'ja' ? jaPath : enPath
  const home = page === urls.home
  return <nav className={!footer && !home ? 'nav-legal' : undefined} aria-label={footer ? t.footerNav : t.mainNav}>
    <RouterLink to={urls.home} activeOptions={{ exact: true }} aria-current={home ? 'page' : undefined}>{t.home}</RouterLink>
    {!footer && home && <a href="#films">{t.films}</a>}
    <RouterLink to={urls.privacy} aria-current={page === urls.privacy ? 'page' : undefined}>{t.privacy}</RouterLink>
    <RouterLink to={urls.terms} aria-current={page === urls.terms ? 'page' : undefined}>{t.terms}</RouterLink>
  </nav>
}

function SiteHeader({lang, page, alternate}: {lang: Locale; page: Page; alternate: Page}) {
  const switchTo = lang === 'ja' ? 'en' : 'ja'
  return <>
    <a className="skip" href="#main">{labels[lang].skip}</a>
    <header className="site-header">
      <div className="wrap header-inner">
        <RouterLink className="brand" to={lang === 'ja' ? jaPath.home : enPath.home}>
          <img className="brand-icon" src={asset('assets/favicon.png')} height={38} width={38} alt="" />
          <Wordmark />
        </RouterLink>
        <MainNav lang={lang} page={page} />
        <RouterLink className="language" to={alternate} lang={switchTo} hrefLang={switchTo}>{labels[lang].alternate}</RouterLink>
      </div>
    </header>
  </>
}

function FilmHome({lang, description}: {lang: Locale; description: string}) {
  const t = labels[lang]
  const {data: catalog} = useQuery(featuredQuery)
  const film = catalog.featured
  const localized = film[lang]
  const urls = lang === 'ja' ? jaPath : enPath
  return <main id="main" className="wrap">
    <section className="hero" aria-labelledby="tagline">
      <p className="eyebrow">{t.introType}</p>
      <h1 className="hero-title" id="tagline"><Wordmark hero /></h1>
      <img className="hero-mark" src={asset('assets/ultraviolet-trefoil.webp')} width={780} height={780} alt="" />
      <div className="hero-copy">
        <p className="hero-tagline">{lang === 'ja'
          ? <><span className="phrase">アルゴリズムを、</span><wbr /><span className="phrase">目に見えるかたちに。</span></>
          : <img src={asset('assets/tagline-helvetica-neue.png')} width={1736} height={148} alt="Algorithms made visible." />}</p>
        <p className="intro">{description}</p>
        <a className="button" aria-label={lang === 'ja' ? 'YouTubeで見る（Algopiaチャンネル）' : undefined} href={catalog.channel}>
          <svg className="yt" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.8 6.8a2.8 2.8 0 0 0-2-2C18.1 4.3 12 4.3 12 4.3s-6.1 0-7.8.5a2.8 2.8 0 0 0-2 2 29 29 0 0 0 0 10.4 2.8 2.8 0 0 0 2 2c1.7.5 7.8.5 7.8.5s6.1 0 7.8-.5a2.8 2.8 0 0 0 2-2 29 29 0 0 0 0-10.4ZM10 15.5v-7l6 3.5Z" /></svg>
          {t.channel}
        </a>
      </div>
    </section>
    <section className="feature" id="films" aria-labelledby="featured-title">
      <figure className="min-w-0">
        <img src={asset(film.cover)} width={1440} height={810} alt={localized.alt} />
        <figcaption>{localized.caption}</figcaption>
      </figure>
      <div className="min-w-0">
        <p className="eyebrow">{t.featured}</p>
        <h2 id="featured-title" lang="en"><img src={asset(film.headingArtwork)} width={1262} height={181} alt={film.title} /></h2>
        <p>{localized.description}</p>
        <a className="text-link" href={film.href}>{t.watch}</a>
      </div>
    </section>
    <section className="site-note" aria-labelledby="site-note-heading">
      <div className="min-w-0"><h2 id="site-note-heading">{t.publishing}</h2><p>{t.dataNote}</p></div>
      <ul className="legal-links"><li><RouterLink to={urls.privacy}>{t.policy}</RouterLink></li><li><RouterLink to={urls.terms}>{t.terms}</RouterLink></li></ul>
    </section>
  </main>
}

function Policy({page}: {page: LegalPage}) {
  const doc = copy[page]
  return <main id="main" className="wrap"><article className="doc">
    <p className="eyebrow">Algopia Publishing CLI</p><h1>{doc.heading}</h1><p className="intro">{doc.date}</p>
    {doc.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2>
      {section.paragraphs.map((paragraph, i) =>
        <p key={i}>{paragraph.map((segment, j) => {
          if (typeof segment === 'string') return <Fragment key={j}>{segment}</Fragment>
          const path = '/' + segment.href
          return isPage(path)
            ? <RouterLink key={j} to={path}>{segment.text}</RouterLink>
            : <a key={j} href={segment.href}>{segment.text}</a>
        })}</p>)}
    </section>)}
  </article></main>
}

export function Site({page}: {page: Page}) {
  const info = metadata[page]
  const lang = info.lang as Locale
  const alternate = isPage(info.alternate) ? info.alternate : '/'
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = info.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', info.description)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', 'https://n0f.github.io/algopia-site' + page)
    const translated = document.querySelector('link[rel="alternate"]')
    translated?.setAttribute('hreflang', lang === 'ja' ? 'en' : 'ja')
    translated?.setAttribute('href', 'https://n0f.github.io/algopia-site' + alternate)
  }, [alternate, info, lang, page])
  return <>
    <SiteHeader lang={lang} page={page} alternate={alternate} />
    {page === '/' || page === '/en.html' ? <FilmHome lang={lang} description={info.description} /> : <Policy page={page} />}
    <footer><div className="wrap footer-inner"><span className="footer-label">Algopia</span>
      <MainNav lang={lang} page={page} footer />
    </div></footer>
  </>
}
