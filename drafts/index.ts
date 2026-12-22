import type { Article } from '../src/writing/types'

/**
 * Local drafts, bundled only when DRAFTS=1 (`yarn drafts`).
 * Files in drafts/local/ are excluded from git on purpose (this repo is
 * public): keep unreviewed drafts there and move them to
 * src/writing/articles/ only when they are approved for publishing.
 * drafts/_template.ts is a file to copy, not a draft, so it is not listed.
 */
const local = import.meta.glob<{ default: Article }>('./local/*.ts', { eager: true })

export const DRAFTS: Article[] = [...Object.values(local).map((m) => m.default)]
