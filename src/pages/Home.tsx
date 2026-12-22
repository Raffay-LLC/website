import { useEffect, useRef, useState } from 'react'
import { CREDENTIALS, LINKS, PROFILE, PROJECTS, TIMELINE, type Project } from '../content'
import { RollWord } from '../components/Bits'
import { copyText } from '../lib/utils'
import { ARCHIVE, ARTICLES, KIND_LABEL, formatDate } from '../writing'
import type { ArticleKind } from '../writing/types'
import './home.css'

const FOCUS_LABELS = ['Evaluation', 'Agent workflows', 'Inference economics']

function Hero() {
  return (
    <section className="home-hero" aria-labelledby="hero-h">
      <div className="home-shell home-hero-grid">
        <div className="home-hero-main">
          <h1 id="hero-h" className="home-hero-name">
            Raffay Sajjad
          </h1>
          <p className="hero-role">{PROFILE.role}</p>
          <p className="hero-lede">{PROFILE.lede}</p>
          <p className="hero-meta mono">{PROFILE.affiliations}</p>

          <p className="home-hero-actions">
            <a className="home-btn" href="#work">
              Explore my work
            </a>
            <a className="home-hero-link" href="/writing">
              Read my writing
            </a>
            <a className="home-hero-link" href={`mailto:${PROFILE.email}`}>
              Email
            </a>
          </p>
        </div>

        <aside className="home-hero-aside" aria-labelledby="focus-h">
          <img
            className="home-portrait"
            src={PROFILE.photo}
            alt="Raffay Sajjad"
            width={104}
            height={104}
            decoding="async"
          />
          <div>
            <h2 id="focus-h" className="home-focus-label mono">
              What I'm working on
            </h2>
            <ul className="home-focus-list">
              {PROFILE.focus.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  )
}

function Featured() {
  const entry = ARCHIVE.find((item) => item.href.includes('confirm-before-you-write'))
  const finly = PROJECTS.find((project) => project.slug === 'finly')

  return (
    <section className="home-section home-featured" aria-labelledby="featured-h">
      <div className="home-shell">
        <h2 id="featured-h" className="home-h2">
          Featured write-up
        </h2>
        <div className="home-featured-block">
          {entry ? (
            <>
              <p className="home-label mono">
                {KIND_LABEL[entry.kind]} ·{' '}
                <time dateTime={entry.date}>{formatDate(entry.date)}</time> · {entry.publisher}
              </p>
              <h3 className="home-featured-title">
                <a href={entry.href}>{entry.title}</a>
              </h3>
              <p className="home-featured-summary">
                Finly's assistant can add expenses and change budgets, but the model never writes anything itself. The
                server holds each change behind a five-minute token until you tap confirm. Includes the production bug
                where a model faked its own confirmation card.
              </p>
              <p className="home-featured-related">
                <a href="/work/finly">Related: Finly case study</a>
              </p>
            </>
          ) : (
            <>
              <p className="home-label mono">Case study</p>
              <h3 className="home-featured-title">
                <a href="/work/finly">{finly?.display ?? 'Finly'}</a>
              </h3>
              {finly ? <p className="home-featured-summary">{finly.tagline}</p> : null}
            </>
          )}
        </div>
      </div>
    </section>
  )
}

function ProjectRow({ project }: { project: Project }) {
  return (
    <li className="home-work-row">
      <div className="home-work-id">
        <p className="home-work-name">{project.display}</p>
        <p className="home-work-status mono">{project.caseStatus ?? project.status.label}</p>
      </div>
      <p className="home-work-summary">{project.homeSummary ?? project.tagline}</p>
      <p className="home-work-links">
        <a href={`/work/${project.slug}`}>
          Read the case study<span className="sr-only">: {project.display}</span>
        </a>
        {project.kind === 'product' && project.href ? (
          <a className="home-work-ext" href={project.href}>
            {project.hrefLabel}
          </a>
        ) : null}
      </p>
    </li>
  )
}

function Work() {
  const employers = PROJECTS.filter((project) => project.kind === 'employer')
  const products = PROJECTS.filter((project) => project.kind === 'product')

  return (
    <section id="work" className="home-section" aria-labelledby="work-h">
      <div className="home-shell">
        <h2 id="work-h" className="home-h2">
          Selected work
        </h2>

        <div className="home-work-group">
          <h3 className="home-group-label mono">Employer</h3>
          <ul className="home-work-list">
            {employers.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </ul>
        </div>

        <div className="home-work-group">
          <h3 className="home-group-label mono">Independent products</h3>
          <ul className="home-work-list">
            {products.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Experiments() {
  return (
    <section id="experiments" className="home-section" aria-labelledby="experiments-h">
      <div className="home-shell">
        <h2 id="experiments-h" className="home-h2">
          Research and experiments
        </h2>
        <p className="home-prose">
          I'm setting up small, repeatable tests of how agents behave on ordinary business tasks: pulling numbers,
          updating records, handing work to each other. Nothing is finished yet. When something is, it goes here with the
          method and the data, including what didn't work.
        </p>
        <ul className="home-exp-list">
          {PROFILE.focus.map((item, index) => (
            <li key={item}>
              <strong className="home-exp-label mono">{FOCUS_LABELS[index]}</strong>
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="home-muted mono">Nothing published here yet.</p>
      </div>
    </section>
  )
}

type WritingRow = {
  key: string
  title: string
  href: string
  date: string
  kind: ArticleKind
  archive: boolean
}

const latestWriting: WritingRow[] = [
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
]
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, 5)

function Writing() {
  return (
    <section id="writing" className="home-section" aria-labelledby="writing-h">
      <div className="home-shell">
        <h2 id="writing-h" className="home-h2">
          Latest writing
        </h2>
        <ol className="home-writing-list">
          {latestWriting.map((row) => (
            <li key={row.key} className="home-writing-item">
              <time className="mono" dateTime={row.date}>
                {formatDate(row.date)}
              </time>
              <a className="home-writing-title" href={row.href}>
                {row.title}
              </a>
              <span className="home-writing-kind mono">{KIND_LABEL[row.kind]}</span>
              {row.archive ? <span className="home-writing-ext mono">on tiercel.io ↗</span> : null}
            </li>
          ))}
        </ol>
        <p className="home-more">
          <a href="/writing">All writing →</a>
        </p>
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="home-section" aria-labelledby="about-h">
      <div className="home-shell">
        <h2 id="about-h" className="home-h2">
          About
        </h2>
        <p className="home-prose">
          I've been writing software professionally since 2019. I started on web frontends (React, Next.js, Remix) and
          gradually took on whole products, backend and infrastructure included. I joined Trafilea in July 2022 and have
          led the Business Support group since 2025. In 2026 I started Tiercel to ship products of my own. I have an MS
          in Computer Science from LUMS and live in Lahore.
        </p>

        <section id="experience" className="home-about-block" aria-labelledby="experience-h">
          <h3 id="experience-h" className="home-h3">
            Experience
          </h3>
          <ol className="home-timeline">
            {TIMELINE.map((item) => (
              <li key={`${item.org}-${item.from}`} className="home-timeline-item">
                <div className="home-timeline-who">
                  <p className="home-timeline-org">{item.org}</p>
                  <p className="home-timeline-role">{item.role}</p>
                  <p className="home-timeline-place mono">{item.place}</p>
                </div>
                <div className="home-timeline-body">
                  <p className="home-timeline-period mono">{item.period}</p>
                  <p className="home-timeline-impact">{item.impact}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="home-about-block" aria-labelledby="education-h">
          <h3 id="education-h" className="home-h3">
            Education
          </h3>
          <ul className="home-edu">
            {CREDENTIALS.map((credential) => (
              <li key={credential.label}>
                <span className="home-edu-label">{credential.label}</span>
                <span className="home-edu-detail">
                  {credential.detail}
                  {credential.detail.includes(credential.year) ? '' : `, ${credential.year}`}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div id="now" className="home-about-block">
          <h3 className="home-h3">Now</h3>
          <p>Right now:</p>
          <ul className="home-now-list">
            {PROFILE.focus.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="home-now-date mono">
            <time dateTime={PROFILE.updatedIso}>{PROFILE.updated}</time>
          </p>
        </div>
      </div>
    </section>
  )
}

/** The copy control rolls to "Copied" with a check that draws itself, then rolls back. */
function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  async function onClick() {
    if (!(await copyText(text, 'Email copied', { silent: true }))) return
    setDone(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setDone(false), 1900)
  }
  return (
    <>
      <button type="button" className={`link-btn copy-btn${done ? ' is-done' : ''}`} onClick={() => void onClick()}>
        {done ? (
          <svg className="copy-check" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false">
            <path
              d="M3 8.5l3.2 3.2L13 4.8"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="square"
              pathLength="1"
            />
          </svg>
        ) : null}
        <RollWord text={done ? 'Copied' : 'Copy'} />
      </button>
      <span className="sr-only" role="status">
        {done ? 'Email copied' : ''}
      </span>
    </>
  )
}

function Contact() {
  return (
    <section id="contact" className="home-section home-contact" aria-labelledby="contact-h">
      <div className="home-shell">
        <span id="ask" aria-hidden="true"></span>
        <h2 id="contact-h" className="home-h2">
          Contact
        </h2>
        <p className="home-prose">
          Email works best. I'm happy to talk about engineering, agents in production, or anything on this site.
        </p>
        <p className="home-contact-email">
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          <CopyButton text={PROFILE.email} />
        </p>
        <ul className="home-socials">
          {LINKS.map((link) => (
            <li key={link.label}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <main id="main" className="home">
      <Hero />
      <Featured />
      <Work />
      <Experiments />
      <Writing />
      <About />
      <Contact />
    </main>
  )
}
