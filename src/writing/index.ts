import { WRITING } from '../content'
import { DRAFTS } from 'virtual:drafts'
import { PUBLISHED } from './articles'
import { DIAGRAM_NAMES } from './diagram-names'
import { isSafeUrl } from './inline'
import type { ArchiveEntry, Article, ArticleKind, Block } from './types'

export const WRITING_INTRO =
  "Notes on things I've built and what went wrong along the way. Older notes were published on Tiercel's site and link there with their original dates."

export const KIND_LABEL: Record<ArticleKind, string> = {
  experiment: 'Experiment',
  'technical-note': 'Technical note',
  analysis: 'Analysis',
  commentary: 'Commentary',
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Formats a YYYY-MM-DD date as e.g. "19 Oct 2026". */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  return `${day} ${MONTHS[month - 1]} ${year}`
}

export const ARTICLES: Article[] = [...PUBLISHED, ...DRAFTS].sort((a, b) =>
  b.published.localeCompare(a.published),
)

export const ARCHIVE: ArchiveEntry[] = WRITING.map((entry) => ({
  title: entry.title,
  href: entry.href ?? `https://tiercel.io/notes/${entry.slug}`,
  publisher: entry.publisher ?? 'Tiercel',
  date: entry.date,
  kind: (entry.kind ?? 'technical-note') as ArticleKind,
}))

export function articleBySlug(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug)
}

const DATE = /^\d{4}-\d{2}-\d{2}$/

function isRealDate(value: string): boolean {
  if (!DATE.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

function localToday(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function textFields(blocks: Block[]): string[] {
  const out: string[] = []
  for (const block of blocks) {
    switch (block.type) {
      case 'p':
      case 'h2':
      case 'h3':
      case 'quote':
      case 'note':
        out.push(block.text)
        break
      case 'list':
        out.push(...block.items)
        break
      case 'table':
        out.push(block.caption, ...block.head, ...block.rows.flat())
        break
      case 'figure':
      case 'diagram':
      case 'terminal':
        if (block.caption) out.push(block.caption)
        break
      case 'code':
        break
    }
  }
  return out
}

function checkInlineUrls(text: string, fail: (message: string) => never) {
  const link = /\[[^\]]*\]\(([^)\s]+)\)/g
  for (const match of text.matchAll(link)) {
    if (!isSafeUrl(match[1])) fail(`unsafe URL "${match[1]}"`)
  }
}

/**
 * Validates the local article list. Throws an Error naming the offending slug
 * so a bad article fails the build instead of shipping broken metadata.
 */
export function validateArticles(
  list: Article[],
  { allowDrafts }: { allowDrafts: boolean },
): void {
  const archiveSlugs = new Set(WRITING.map((entry) => entry.slug))
  const seen = new Set<string>()
  const today = localToday()
  const kinds: ArticleKind[] = ['experiment', 'technical-note', 'analysis', 'commentary']

  for (const article of list) {
    const slug =
      typeof article.slug === 'string' && article.slug.trim() ? article.slug : '(missing slug)'
    const fail = (message: string): never => {
      throw new Error(`writing: article "${slug}": ${message}`)
    }

    if (typeof article.slug !== 'string' || !article.slug.trim()) fail('missing slug')
    if (seen.has(slug)) fail('duplicate slug')
    if (archiveSlugs.has(slug)) fail('slug duplicates an archive entry')
    seen.add(slug)

    for (const field of ['title', 'summary', 'published', 'category', 'author'] as const) {
      if (typeof article[field] !== 'string' || !article[field].trim()) {
        fail(`missing or empty ${field}`)
      }
    }
    if (!kinds.includes(article.kind)) fail(`unknown kind "${String(article.kind)}"`)
    if (article.status !== 'draft' && article.status !== 'published') {
      fail(`unknown status "${String(article.status)}"`)
    }
    if (article.status === 'draft' && !allowDrafts) {
      fail('draft article in a production build')
    }
    if (!Array.isArray(article.tags)) fail('missing tags array')
    if (article.tags.length > 5) fail('more than 5 tags')
    if (!Array.isArray(article.references)) fail('missing references array')
    if (!Array.isArray(article.blocks) || article.blocks.length === 0) {
      fail('missing or empty blocks')
    }

    if (!isRealDate(article.published)) fail(`invalid published date "${article.published}"`)
    if (article.published > today) fail(`published date "${article.published}" is in the future`)
    if (article.updated !== undefined) {
      if (!isRealDate(article.updated)) fail(`invalid updated date "${article.updated}"`)
      if (article.updated > today) fail(`updated date "${article.updated}" is in the future`)
      if (article.updated < article.published) fail('updated date is earlier than published')
    }

    for (const reference of article.references) {
      if (!reference.title?.trim()) fail('reference is missing a title')
      if (!isSafeUrl(reference.href)) fail(`unsafe reference URL "${reference.href}"`)
    }
    if (article.links) {
      for (const [name, href] of Object.entries(article.links)) {
        if (href !== undefined && !isSafeUrl(href)) fail(`unsafe ${name} link URL "${href}"`)
      }
    }

    const ids = new Set<string>()
    for (const block of article.blocks) {
      switch (block.type) {
        case 'p':
          if (!block.text.trim()) fail('empty paragraph')
          checkInlineUrls(block.text, fail)
          break
        case 'h2':
        case 'h3': {
          if (!block.text.trim()) fail('empty heading')
          if (!block.id?.trim()) fail('heading is missing an id')
          if (ids.has(block.id)) fail(`duplicate heading id "${block.id}"`)
          ids.add(block.id)
          checkInlineUrls(block.text, fail)
          break
        }
        case 'list':
          if (!Array.isArray(block.items) || block.items.length === 0) fail('empty list')
          for (const item of block.items) checkInlineUrls(item, fail)
          break
        case 'code':
          if (!block.code.trim()) fail('empty code block')
          break
        case 'quote':
          if (!block.text.trim()) fail('empty quote')
          checkInlineUrls(block.text, fail)
          break
        case 'table':
          if (!block.caption.trim()) fail('table is missing a caption')
          if (!Array.isArray(block.head) || block.head.length === 0) fail('table is missing a head')
          if (!Array.isArray(block.rows)) fail('table is missing rows')
          break
        case 'figure':
          if (!isSafeUrl(block.src)) fail(`unsafe figure src "${block.src}"`)
          if (!block.alt.trim()) fail('figure is missing alt text')
          if (!(block.width > 0) || !(block.height > 0)) fail('figure has invalid dimensions')
          break
        case 'diagram':
          if (!(DIAGRAM_NAMES as readonly string[]).includes(block.name)) fail(`unknown diagram "${block.name}"`)
          if (!block.alt.trim()) fail('diagram is missing alt text')
          break
        case 'terminal':
          if (!block.title.trim()) fail('terminal is missing a title')
          if (!Array.isArray(block.lines) || block.lines.length === 0) fail('empty terminal')
          break
        case 'note':
          if (!block.text.trim()) fail('empty note')
          checkInlineUrls(block.text, fail)
          break
      }
    }

    for (const text of textFields(article.blocks)) checkInlineUrls(text, fail)
  }
}
