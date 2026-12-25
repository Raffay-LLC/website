import { useEffect, useMemo, useRef, useState } from 'react'
import { LINKS, PROFILE, PROJECTS } from '../content'
import { track } from '../lib/analytics'
import { copyText, currentTheme, goTo, toggleTheme, useModKey } from '../lib/utils'

type Item = {
  id: string
  group: string
  label: string
  hint?: string
  keywords?: string
  run: () => void
}

/** Header button plus the ⌘K dialog. Also owns the global shortcut. */
export function Palette({ route }: { route: string }) {
  const [open, setOpen] = useState(false)
  const mod = useModKey()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <button
        type="button"
        className="jump"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-keyshortcuts="Control+K Meta+K"
      >
        <span>Jump to</span>
        <kbd className="kbd" aria-hidden="true">
          {mod}
          {mod === '⌘' ? '' : ' '}K
        </kbd>
      </button>
      {open ? <PaletteDialog route={route} onClose={() => setOpen(false)} /> : null}
    </>
  )
}

function PaletteDialog({ route, onClose }: { route: string; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const items = useMemo<Item[]>(() => {
    const go = (id: string) => () => goTo(id, route)
    const open = (href: string) => () => {
      window.location.href = href
    }
    const external = (href: string) => () => {
      window.open(href, '_blank', 'noopener')
    }
    return [
      { id: 'work', group: 'Go to', label: 'Work', keywords: 'selected projects case studies', run: go('work') },
      { id: 'writing', group: 'Go to', label: 'Writing', keywords: 'notes articles', run: open('/writing') },
      { id: 'about', group: 'Go to', label: 'About', keywords: 'bio experience education', run: go('about') },
      { id: 'contact', group: 'Go to', label: 'Contact', keywords: 'email reach', run: go('contact') },
      ...PROJECTS.map((p) => ({
        id: `p-${p.slug}`,
        group: 'Case studies',
        label: p.display,
        hint: p.period,
        keywords: `${p.name} ${p.tagline}`,
        run: open(`/work/${p.slug}`),
      })),
      {
        id: 'email',
        group: 'Actions',
        label: 'Copy email address',
        hint: PROFILE.email,
        keywords: 'contact mail',
        run: () => {
          track('contact_click', { method: 'copy', placement: 'jump' })
          void copyText(PROFILE.email, 'Email copied')
        },
      },
      {
        id: 'theme',
        group: 'Actions',
        label: `Switch to ${currentTheme() === 'dark' ? 'light' : 'dark'} theme`,
        keywords: 'dark light mode appearance',
        run: toggleTheme,
      },
      ...LINKS.filter((l) => l.label === 'GitHub' || l.label === 'LinkedIn').map((l) => ({
        id: `l-${l.label}`,
        group: 'Links',
        label: l.label,
        hint: l.handle,
        run: external(l.href),
      })),
    ]
  }, [route])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((it) => `${it.label} ${it.keywords ?? ''} ${it.group}`.toLowerCase().includes(q))
  }, [items, query])

  const activeIndex = Math.min(active, Math.max(results.length - 1, 0))
  const activeId = results[activeIndex]?.id

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    track('jump_open')
    document.documentElement.classList.add('lock')
    inputRef.current?.focus()
    return () => {
      document.documentElement.classList.remove('lock')
      previous?.focus?.()
    }
  }, [])

  useEffect(() => {
    if (activeId) document.getElementById(`pal-${activeId}`)?.scrollIntoView({ block: 'nearest' })
  }, [activeId])

  function choose(item: Item | undefined) {
    if (!item) return
    onClose()
    track('jump_select', { item: item.id })
    // Let the dialog close and focus return to where it was, then act.
    window.setTimeout(item.run, 0)
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive(Math.min(activeIndex + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive(Math.max(activeIndex - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      choose(results[activeIndex])
    } else if (e.key === 'Tab') {
      // Keep focus inside the dialog: the input is its only tab stop.
      e.preventDefault()
      inputRef.current?.focus()
    }
  }

  let lastGroup = ''
  return (
    <div className="pal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="pal"
        role="dialog"
        aria-modal="true"
        aria-label="Jump to a section, project or link"
        onKeyDown={onKeyDown}
      >
        <input
          ref={inputRef}
          className="pal-input"
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="pal-list"
          aria-activedescendant={activeId ? `pal-${activeId}` : undefined}
          aria-label="Search"
          placeholder="Search pages and links"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          autoComplete="off"
          spellCheck={false}
        />
        <ul id="pal-list" className="pal-list" role="listbox" aria-label="Results">
          {results.length === 0 ? <li className="pal-empty">Nothing matches “{query}”.</li> : null}
          {results.map((it, i) => {
            const header = it.group !== lastGroup
            lastGroup = it.group
            return (
              <li key={it.id} role="presentation">
                {header ? <p className="pal-group">{it.group}</p> : null}
                <div
                  id={`pal-${it.id}`}
                  role="option"
                  aria-selected={i === activeIndex}
                  className="pal-item"
                  onMouseMove={() => setActive(i)}
                  onClick={() => choose(it)}
                >
                  <span>{it.label}</span>
                  {it.hint ? <span className="pal-hint">{it.hint}</span> : null}
                </div>
              </li>
            )
          })}
        </ul>
        <p className="pal-foot" aria-hidden="true">
          <span>↑↓ move</span>
          <span>↵ open</span>
          <span>esc close</span>
        </p>
      </div>
    </div>
  )
}
