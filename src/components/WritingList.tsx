import { ARCHIVE, ARTICLES, formatDate } from '../writing'
import '../writing/writing.css'
import { Arrow, LinkRow } from './Bits'

const ROWS = [
  ...ARTICLES.map((article) => ({
    title: article.title,
    href: `/writing/${article.slug}`,
    date: article.published,
    site: '',
  })),
  ...ARCHIVE.map((entry) => ({
    title: entry.title,
    href: entry.href,
    date: entry.date,
    site: new URL(entry.href).hostname,
  })),
].sort((a, b) => b.date.localeCompare(a.date))

/** Articles on this site and older notes elsewhere, newest first. */
export function WritingList({ limit }: { limit?: number }) {
  return (
    <ol className="wr-list">
      {ROWS.slice(0, limit).map((row) => (
        <LinkRow key={row.href} href={row.href} className="wr-item">
          <time dateTime={row.date}>{formatDate(row.date)}</time>
          <a className="wr-item-title" href={row.href}>
            {row.title}
          </a>
          <span className="row-end">
            {row.site}
            <Arrow dir={row.site ? 'up-right' : 'right'} />
          </span>
        </LinkRow>
      ))}
    </ol>
  )
}
