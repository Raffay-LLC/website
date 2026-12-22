import type { ReactNode } from 'react'
import { KIND_LABEL, formatDate } from '../writing'
import { Diagram } from '../writing/diagrams'
import { renderInline } from '../writing/inline'
import type { Article as ArticleData, Block } from '../writing/types'
import '../writing/writing.css'

function renderBlock(block: Block, index: number): ReactNode {
  switch (block.type) {
    case 'p':
      return <p key={index}>{renderInline(block.text)}</p>
    case 'h2':
      return (
        <h2 key={index} id={block.id}>
          {renderInline(block.text)}
        </h2>
      )
    case 'h3':
      return (
        <h3 key={index} id={block.id}>
          {renderInline(block.text)}
        </h3>
      )
    case 'list': {
      const items = block.items.map((item, i) => <li key={i}>{renderInline(item)}</li>)
      return block.ordered ? <ol key={index}>{items}</ol> : <ul key={index}>{items}</ul>
    }
    case 'code': {
      const label = block.caption ? `Code: ${block.caption}` : 'Code sample'
      return (
        <div key={index} className="wr-block">
          <div className="wr-scroll" role="region" aria-label={label} tabIndex={0}>
            <pre>
              <code className={block.lang ? `language-${block.lang}` : undefined}>
                {block.code}
              </code>
            </pre>
          </div>
          {block.caption ? <p className="wr-caption">{block.caption}</p> : null}
        </div>
      )
    }
    case 'quote':
      return (
        <blockquote key={index} className="wr-quote">
          <p>{renderInline(block.text)}</p>
          {block.cite ? (
            <footer className="wr-cite">
              — <cite>{block.cite}</cite>
            </footer>
          ) : null}
        </blockquote>
      )
    case 'table':
      return (
        <div key={index} className="wr-block">
          <div className="wr-scroll" role="region" aria-label={block.caption} tabIndex={0}>
            <table>
              <caption>{block.caption}</caption>
              <thead>
                <tr>
                  {block.head.map((cell, i) => (
                    <th key={i} scope="col">
                      {renderInline(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, c) => (
                      <td key={c}>{renderInline(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )
    case 'figure':
      return (
        <figure key={index} className="wr-figure">
          <img
            src={block.src}
            alt={block.alt}
            width={block.width}
            height={block.height}
            loading="lazy"
          />
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        </figure>
      )
    case 'diagram':
      return (
        <figure key={index} className="wr-figure wr-diagram">
          <div className="wr-scroll" role="region" aria-label={`Diagram: ${block.alt}`} tabIndex={0}>
            <Diagram name={block.name} alt={block.alt} />
          </div>
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        </figure>
      )
    case 'terminal':
      return (
        <figure key={index} className="wr-figure wr-term">
          <div className="wr-term-bar" aria-hidden="true">
            <span className="wr-term-dots">
              <i />
              <i />
              <i />
            </span>
            <span>{block.title}</span>
          </div>
          <div className="wr-scroll" role="region" aria-label={`Terminal: ${block.title}`} tabIndex={0}>
            <pre>
              {block.lines.map((line, i) => (
                <span key={i} className={`wr-term-${line.kind ?? 'out'}`}>
                  {line.kind === 'cmd' ? '$ ' : ''}
                  {line.text}
                  {'\n'}
                </span>
              ))}
            </pre>
          </div>
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        </figure>
      )
    case 'note':
      return (
        <aside key={index} className="wr-note" aria-label="Note">
          <p>{renderInline(block.text)}</p>
        </aside>
      )
  }
}

export default function Article({ article }: { article: ArticleData }) {
  const h2s = article.blocks.filter(
    (block): block is Extract<Block, { type: 'h2' }> => block.type === 'h2',
  )
  const links: [string, string][] = []
  if (article.links?.code) links.push(['Code', article.links.code])
  if (article.links?.data) links.push(['Data', article.links.data])
  if (article.links?.demo) links.push(['Demo', article.links.demo])

  return (
    <main id="main" className="wr-page">
      <div className="wrap">
        <p className="wr-back">
          <a href="/writing">← All writing</a>
        </p>
        <article className="wr-article">
          <header className="wr-head">
            <p className="wr-meta mono">
              {KIND_LABEL[article.kind]} ·{' '}
              <time dateTime={article.published}>{formatDate(article.published)}</time>
              {article.updated ? (
                <>
                  {' '}
                  · Updated <time dateTime={article.updated}>{formatDate(article.updated)}</time>
                </>
              ) : null}
            </p>
            <h1 className="wr-title">{article.title}</h1>
            <p className="wr-byline">By {article.author}</p>
            <p className="wr-lede">{article.summary}</p>
          </header>

          {article.toc && h2s.length > 0 ? (
            <nav className="wr-toc" aria-label="Contents">
              <p className="wr-toc-label mono">Contents</p>
              <ol>
                {h2s.map((heading) => (
                  <li key={heading.id}>
                    <a href={`#${heading.id}`}>{heading.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}

          <div className="wr-body">{article.blocks.map((block, i) => renderBlock(block, i))}</div>

          {links.length > 0 ? (
            <section className="wr-links" aria-labelledby="wr-links-title">
              <h2 id="wr-links-title">Links</h2>
              <ul>
                {links.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} rel="noopener">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {article.references.length > 0 ? (
            <section className="wr-refs" aria-labelledby="wr-refs-title">
              <h2 id="wr-refs-title">References</h2>
              <ol>
                {article.references.map((reference, i) => (
                  <li key={`${reference.href}-${i}`}>
                    <a href={reference.href} rel="noopener">
                      {reference.title}
                    </a>
                    {reference.publisher ? (
                      <span className="wr-ref-pub"> — {reference.publisher}</span>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </article>
      </div>
    </main>
  )
}
