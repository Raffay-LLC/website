import { useEffect, useRef, useState } from 'react'
import { LINKS, PROFILE } from './content'
import { LocalTime, Toaster } from './components/Bits'
import { toggleTheme, useModKey } from './lib/utils'
import { Palette } from './components/Palette'
import Home from './pages/Home'
import Work from './pages/Work'
import Writing from './pages/Writing'
import Article from './pages/Article'
import { projectFor } from './seo'
import { articleBySlug } from './writing'

const NAV_LINKS: [string, string][] = [
  ['Work', '#work'],
  ['Experiments', '#experiments'],
  ['Writing', '/writing'],
  ['About', '#about'],
  ['Contact', '#contact'],
]

function Header({ route }: { route: string }) {
  const base = route === '/' ? '' : '/'
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeMenu()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  function closeMenu() {
    setOpen(false)
    window.setTimeout(() => menuRef.current?.focus(), 0)
  }

  function hrefFor(href: string) {
    return href.startsWith('#') ? `${base}${href}` : href
  }

  return (
    <header className="bar">
      <div className="wrap bar-in">
        <a className="brand" href="/" aria-label={`${PROFILE.name}, home`}>
          <span className="brand-mark" aria-hidden="true" />
          {PROFILE.name}
        </a>
        <button
          ref={menuRef}
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((value) => !value)}
        >
          Menu
        </button>
        <nav id="site-nav" className={`site-nav${open ? ' is-open' : ''}`} aria-label="Sections">
          <ul className="nav">
            {NAV_LINKS.map(([label, href]) => {
              const current = href === '/writing' && (route === '/writing' || route.startsWith('/writing/'))
              return (
                <li key={href}>
                  <a
                    href={hrefFor(href)}
                    aria-current={current ? 'page' : undefined}
                    onClick={() => {
                      if (open) closeMenu()
                    }}
                  >
                    {label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="bar-right">
          <span className="clock mono" aria-label="Local time in Lahore">
            <LocalTime timeZone={PROFILE.timeZone} city="Lahore" fallback="Lahore, PK" short />
          </span>
          <Palette route={route} />
        </div>
      </div>
    </header>
  )
}

function Footer() {
  const mod = useModKey()
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <p>
          © 2026 {PROFILE.name} · {PROFILE.location}
        </p>
        <nav className="foot-links" aria-label="Footer">
          <a href={`mailto:${PROFILE.email}`}>Email</a>
          {LINKS.map((link) => (
            <a key={link.label} href={link.href}>
              {link.label}
            </a>
          ))}
          <a href="/feed.xml">RSS</a>
        </nav>
        <p className="foot-keys mono">
          <button type="button" className="link-btn" onClick={toggleTheme}>
            Switch theme
          </button>
          <span>
            <kbd className="kbd">{mod === '⌘' ? '⌘K' : `${mod} K`}</kbd> jump
          </span>
        </p>
      </div>
    </footer>
  )
}

export default function App({ route }: { route: string }) {
  const project = projectFor(route)
  const writingSlug = route.startsWith('/writing/') ? route.slice('/writing/'.length) : null
  const article = writingSlug ? articleBySlug(writingSlug) : undefined
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header route={route} />
      {route === '/writing' ? (
        <Writing />
      ) : article ? (
        <Article article={article} />
      ) : project ? (
        <Work project={project} />
      ) : (
        <Home />
      )}
      <Footer />
      <Toaster />
    </>
  )
}
