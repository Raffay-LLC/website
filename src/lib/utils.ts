import { useSyncExternalStore } from 'react'
import { track } from './analytics'

const reducedQuery = '(prefers-reduced-motion: reduce)'

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia(reducedQuery).matches
}

export const TOAST_EVENT = 'site:toast'

export function toast(message: string) {
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: message }))
}

/** Copies to the clipboard. Resolves true on success; `silent` skips the toast when the caller shows its own feedback. */
export async function copyText(text: string, message: string, { silent = false } = {}) {
  try {
    await navigator.clipboard.writeText(text)
    if (!silent) toast(message)
    return true
  } catch {
    toast(`Copy failed. It is ${text}`)
    return false
  }
}

/* ------------------------------------------------------------------ */
/* Theme                                                               */
/* ------------------------------------------------------------------ */

export function currentTheme(): 'light' | 'dark' {
  const set = document.documentElement.dataset.theme
  if (set === 'light' || set === 'dark') return set
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function toggleTheme() {
  const next = currentTheme() === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = next
  try {
    localStorage.setItem('theme', next)
  } catch {
    /* storage unavailable: the choice lasts for this visit */
  }
  track('theme_change', { item: next })
  toast(`${next === 'dark' ? 'Dark' : 'Light'} theme`)
}

/** "⌘" on Apple platforms, "Ctrl" elsewhere. Renders "⌘" on the server. */
export function useModKey(): string {
  return useSyncExternalStore(
    () => () => {},
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'),
    () => '⌘',
  )
}

/** Go to a section on the home page, from anywhere. */
export function goTo(id: string, route: string) {
  if (route !== '/') {
    window.location.href = `/#${id}`
    return
  }
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(null, '', `#${id}`)
}
