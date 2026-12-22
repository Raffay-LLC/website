import { ARCHIVE, ARTICLES, KIND_LABEL, WRITING_INTRO, formatDate } from '../writing'
import type { ArticleKind } from '../writing/types'
import '../writing/writing.css'

type Row = {
  key: string
  title: string
  href: string
  date: string
  kind: ArticleKind
  archive: boolean
}

export default function Writing() {
  const featured = ARTICLES.find((article) => article.featured)
  const rows: Row[] = [
    ...ARTICLES.map((article) => ({
      key: `article-${article.slug}`,
      title: article.title,
      href: `/writing/${article.slug}`,
      date: article.published,
      kind: article.kind,
      archive: false,
    })),
    ...ARCHIVE.map((entry) => ({
      key: `archive-${entry.href}`,
      title: entry.title,
      href: entry.href,
      date: entry.date,
      kind: entry.kind,
      archive: true,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <main id="main" className="wr-page">
      <div className="wrap wr-index">
        <h1 className="wr-index-title">Writing</h1>
        <p className="wr-intro">{WRITING_INTRO}</p>

        {featured ? (
          <section className="wr-featured" aria-labelledby="wr-featured-title">
            <p className="wr-meta mono">
              Featured · {KIND_LABEL[featured.kind]} ·{' '}
              <time dateTime={featured.published}>{formatDate(featured.published)}</time>
            </p>
            <h2 id="wr-featured-title" className="wr-featured-title">
              <a href={`/writing/${featured.slug}`}>{featured.title}</a>
            </h2>
            <p className="wr-featured-summary">{featured.summary}</p>
          </section>
        ) : null}

        <ol className="wr-list">
          {rows.map((row) => (
            <li key={row.key} className="wr-item">
              <time className="mono" dateTime={row.date}>
                {formatDate(row.date)}
              </time>
              <a className="wr-item-title" href={row.href}>
                {row.title}
              </a>
              <span className="wr-item-kind mono">{KIND_LABEL[row.kind]}</span>
              {row.archive ? <span className="wr-item-ext mono">on tiercel.io ↗</span> : null}
            </li>
          ))}
        </ol>
      </div>
    </main>
  )
}
