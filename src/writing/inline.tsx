import type { ReactNode } from 'react'

/** Only https URLs and site-relative paths are allowed anywhere in writing. */
export function isSafeUrl(url: string): boolean {
  return (
    /^https:\/\/[^\s]+$/.test(url) ||
    (url.startsWith('/') && !url.startsWith('//') && !/\s/.test(url))
  )
}

const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)/

/**
 * Tiny inline tokenizer for `[label](url)` and `` `code` ``. No HTML is ever
 * injected: everything becomes React elements or plain text.
 */
export function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let buffer = ''
  let key = 0
  const flush = () => {
    if (buffer) {
      out.push(buffer)
      buffer = ''
    }
  }

  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (ch === '`') {
      const end = text.indexOf('`', i + 1)
      if (end !== -1) {
        flush()
        out.push(<code key={`code-${key++}`}>{text.slice(i + 1, end)}</code>)
        i = end + 1
        continue
      }
    } else if (ch === '[') {
      const match = LINK.exec(text.slice(i))
      if (match) {
        flush()
        const label = match[1]
        const url = match[2]
        if (isSafeUrl(url)) {
          out.push(
            <a
              key={`link-${key++}`}
              href={url}
              {...(url.startsWith('https://') ? { rel: 'noopener' } : {})}
            >
              {label}
            </a>,
          )
        } else {
          out.push(label)
        }
        i += match[0].length
        continue
      }
    }
    buffer += ch
    i += 1
  }

  flush()
  return out
}
