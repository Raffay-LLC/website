import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { TOAST_EVENT } from '../lib/utils'

export function Arrow({ dir = 'right' }: { dir?: 'right' | 'up-right' | 'left' }) {
  const paths = {
    right: 'M2 8h11M9 4l4 4-4 4',
    left: 'M14 8H3M7 4L3 8l4 4',
    'up-right': 'M4 12L12 4M5.5 4H12v6.5',
  }
  return (
    <svg className="arrow" viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true" focusable="false">
      <path d={paths[dir]} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  )
}

/**
 * A list row that opens `href` from anywhere in its area. The row must also
 * contain a real link to `href`, which is what keyboard and screen-reader users
 * get. Other links in the row and text selection keep working.
 */
export function LinkRow({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  function onClick(event: MouseEvent<HTMLLIElement>) {
    if (event.defaultPrevented || (event.target as HTMLElement).closest('a, button')) return
    if (window.getSelection()?.toString()) return
    if (event.metaKey || event.ctrlKey) window.open(href, '_blank', 'noopener')
    else window.location.assign(href)
  }
  return (
    <li className={`row ${className}`} onClick={onClick}>
      {children}
    </li>
  )
}

export function Toaster() {
  const [message, setMessage] = useState('')
  useEffect(() => {
    let timer = 0
    const onToast = (e: Event) => {
      setMessage((e as CustomEvent<string>).detail)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setMessage(''), 2400)
    }
    window.addEventListener(TOAST_EVENT, onToast)
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast)
      window.clearTimeout(timer)
    }
  }, [])
  return (
    <div className="toaster" role="status" aria-live="polite">
      {message ? <p className="toast">{message}</p> : null}
    </div>
  )
}
