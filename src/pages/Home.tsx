import { useEffect, useRef, useState } from 'react'
import { CREDENTIALS, LINKS, PROFILE, PROJECTS, TIMELINE, type Project } from '../content'
import { Arrow, LinkRow } from '../components/Bits'
import { WritingList } from '../components/WritingList'
import { track } from '../lib/analytics'
import { copyText } from '../lib/utils'
import './home.css'

function Hero() {
  return (
    <section className="home-hero wrap" aria-labelledby="hero-h">
      <div>
        <h1 id="hero-h" className="home-hero-name">
          {PROFILE.name}
        </h1>
        <p className="hero-role">{PROFILE.role}</p>
        <p className="hero-lede">{PROFILE.lede}</p>
        <p className="home-hero-actions">
          <a className="btn" href={`mailto:${PROFILE.email}`}>
            Email me
          </a>
          <a href="#work">See my work</a>
        </p>
      </div>

      <aside className="home-hero-aside" aria-labelledby="focus-h">
        <img
          className="home-portrait"
          src={PROFILE.photo}
          alt={PROFILE.name}
          width={104}
          height={104}
          decoding="async"
        />
        <div>
          <h2 id="focus-h" className="home-focus-label">
            What I'm working on
          </h2>
          <ul className="home-focus-list">
            {PROFILE.focus.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </aside>
    </section>
  )
}

function ProjectRow({ project }: { project: Project }) {
  const href = `/work/${project.slug}`
  return (
    <LinkRow href={href} className="home-work-row">
      <div>
        <h3 className="home-work-name">
          <a href={href}>{project.display}</a>
        </h3>
        <p className="home-work-status">{project.status.label}</p>
      </div>
      <p className="home-work-summary">{project.homeSummary ?? project.tagline}</p>
      <span className="row-end">
        Case study
        <Arrow />
      </span>
    </LinkRow>
  )
}

function Work() {
  const ordered = [...PROJECTS].sort((a, b) => Number(b.kind === 'employer') - Number(a.kind === 'employer'))
  return (
    <section id="work" className="home-section wrap" aria-labelledby="work-h">
      <h2 id="work-h" className="home-h2">
        Work
      </h2>
      <ul className="home-work-list">
        {ordered.map((project) => (
          <ProjectRow key={project.slug} project={project} />
        ))}
      </ul>
    </section>
  )
}

function Writing() {
  return (
    <section id="writing" className="home-section wrap" aria-labelledby="writing-h">
      <h2 id="writing-h" className="home-h2">
        Writing
      </h2>
      <WritingList limit={5} />
      <p className="home-more">
        <a href="/writing">All writing</a>
      </p>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="home-section wrap" aria-labelledby="about-h">
      <h2 id="about-h" className="home-h2">
        About
      </h2>
      <p className="home-prose">
        I've been writing software professionally since 2021. I started on web frontends (React, Next.js, Remix) and
        gradually took on whole products, backend and infrastructure included. Today I lead engineers, and most of what I
        build and teach is about putting AI to work in a real business.
      </p>

      <h3 id="experience" className="home-h3">
        Experience
      </h3>
      <ol className="home-facts">
        {TIMELINE.map((item) => (
          <li key={`${item.org}-${item.from}`} className="home-fact">
            <p className="home-fact-when">{item.period}</p>
            <div>
              <p className="home-fact-title">{item.org}</p>
              <p>{item.role}</p>
              <p className="home-fact-place">{item.place}</p>
            </div>
            <div className="home-fact-body">
              {item.steps ? (
                <ul className="home-steps">
                  {item.steps.map((step) => (
                    <li key={step.role}>
                      <span>{step.role}</span> <span className="home-fact-when">{step.period}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p>{item.impact}</p>
            </div>
          </li>
        ))}
      </ol>

      <h3 className="home-h3">Education</h3>
      <ul className="home-facts">
        {CREDENTIALS.map((credential) => (
          <li key={credential.label} className="home-fact">
            <p className="home-fact-when">{credential.year}</p>
            <p className="home-fact-title">{credential.label}</p>
            <p className="home-fact-body">{credential.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function CopyEmail() {
  const [done, setDone] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  async function onClick() {
    if (!(await copyText(PROFILE.email, 'Email copied', { silent: true }))) return
    track('contact_click', { method: 'copy', placement: 'contact' })
    setDone(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setDone(false), 1900)
  }
  return (
    <>
      <button type="button" className="link-btn copy-btn" onClick={() => void onClick()}>
        {done ? 'Copied' : 'Copy email'}
      </button>
      <span className="sr-only" role="status">
        {done ? 'Email copied' : ''}
      </span>
    </>
  )
}

function Contact() {
  return (
    <section id="contact" className="home-section wrap" aria-labelledby="contact-h">
      <h2 id="contact-h" className="home-h2">
        Contact
      </h2>
      <p className="home-contact-email">
        <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
        <CopyEmail />
      </p>
      <ul className="home-socials">
        {LINKS.map((link) => (
          <li key={link.label}>
            <a href={link.href}>{link.label}</a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Home() {
  return (
    <main id="main" className="home">
      <Hero />
      <Work />
      <Writing />
      <About />
      <Contact />
    </main>
  )
}
