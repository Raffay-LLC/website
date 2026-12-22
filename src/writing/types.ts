export type ArticleKind = 'experiment' | 'technical-note' | 'analysis' | 'commentary'
export type Block =
  | { type: 'p'; text: string } // inline: [label](https://…) and `code` only
  | { type: 'h2'; text: string; id: string }
  | { type: 'h3'; text: string; id: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'code'; lang?: string; code: string; caption?: string }
  | { type: 'quote'; text: string; cite?: string }
  | { type: 'table'; caption: string; head: string[]; rows: string[][] }
  | { type: 'figure'; src: string; alt: string; caption?: string; width: number; height: number }
  | { type: 'note'; text: string }
export interface Reference {
  title: string
  href: string
  publisher?: string
}
export interface Article {
  slug: string
  title: string
  summary: string
  published: string
  updated?: string // YYYY-MM-DD, real dates only
  category: string
  tags: string[] // max 5 tags
  author: string // 'Raffay Sajjad'
  kind: ArticleKind
  status: 'draft' | 'published'
  featured?: boolean
  toc?: boolean
  references: Reference[]
  links?: { code?: string; data?: string; demo?: string }
  blocks: Block[]
}
export interface ArchiveEntry {
  title: string
  href: string
  publisher: string
  date: string
  kind: ArticleKind
  summary?: string
}
