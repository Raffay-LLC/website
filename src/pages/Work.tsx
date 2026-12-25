import type { ReactNode } from 'react'
import { PROJECTS, SITE, WRITING, type Project } from '../content'
import { CLIPS } from '../clips'
import { Arrow } from '../components/Bits'
import { Device, MotionToggle } from '../components/Device'
import './work.css'

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="work-section" aria-labelledby={id}>
      <h2 id={id} className="work-h2">
        {title}
      </h2>
      <div className="work-body">{children}</div>
    </section>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="work-list">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function Topics({ items }: { items: { title: string; body: string }[] }) {
  return (
    <div className="work-topics">
      {items.map((item) => (
        <div key={item.title}>
          <h3>{item.title}</h3>
          {item.body.split('\n\n').map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      ))}
    </div>
  )
}

export default function Work({ project }: { project: Project }) {
  const index = PROJECTS.indexOf(project)
  const prev = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length]
  const next = PROJECTS[(index + 1) % PROJECTS.length]
  const notes = project.notes
    .map((slug) => WRITING.find((w) => w.slug === slug))
    .filter((w): w is NonNullable<typeof w> => !!w)
  // Links to more reading. The project's own site is already linked in the header.
  const reading = [
    ...(project.evidence ?? []),
    ...notes.map((n) => ({ label: n.title, href: n.href ?? `${SITE.notesBase}/${n.slug}` })),
  ].filter((item, i, all) => item.href !== project.href && all.findIndex((other) => other.href === item.href) === i)

  const facts: [string, string | undefined][] = [
    ['Role', project.role],
    ['Period', project.period],
    ['Status', project.caseStatus],
    ['Stack', project.stack.join(', ')],
  ]

  return (
    <main id="main" className="work-page wrap">
      <p className="back-link">
        <a className="arrow-link" href="/#work">
          <Arrow dir="left" /> All work
        </a>
      </p>

      <header className="work-head">
        <div>
          <h1 className="work-title">{project.display}</h1>
          <p className="work-summary">{project.tagline}</p>
          {project.href ? (
            <p className="work-external">
              <a className="arrow-link" href={project.href}>
                {project.hrefLabel} <Arrow dir="up-right" />
              </a>
            </p>
          ) : null}
        </div>
        <dl className="work-meta">
          {facts.map(([label, value]) =>
            value ? (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ) : null,
          )}
        </dl>
      </header>

      {project.devices.length ? (
        <div className="work-media">
          <div className="work-devices">
            {project.devices.map((d) => (
              <Device key={d.clip} kind={d.kind} clip={CLIPS[d.clip]} />
            ))}
          </div>
          <MotionToggle />
        </div>
      ) : null}

      {project.impact?.length ? (
        <Section id="impact-h" title="Impact">
          <Bullets items={project.impact} />
        </Section>
      ) : null}

      {project.problemStatement ? (
        <Section id="problem-h" title="Problem">
          <p>{project.problemStatement}</p>
        </Section>
      ) : null}

      {project.projects?.length ? (
        <Section id="projects-h" title="Projects">
          <Topics items={project.projects} />
        </Section>
      ) : null}

      {project.contribution?.length ? (
        <Section id="contribution-h" title={project.projects?.length ? 'Day to day' : 'What I did'}>
          <Bullets items={project.contribution} />
        </Section>
      ) : null}

      {project.otherWork?.length ? (
        <Section id="other-h" title="Problems solved along the way">
          <Topics items={project.otherWork} />
        </Section>
      ) : null}

      {project.decisions?.length ? (
        <Section id="decisions-h" title="Decisions">
          <Topics items={project.decisions} />
        </Section>
      ) : null}

      {project.limits?.length ? (
        <Section id="limits-h" title="Limits">
          <Bullets items={project.limits} />
        </Section>
      ) : null}

      {reading.length ? (
        <Section id="reading-h" title="Related writing">
          <ul className="work-links">
            {reading.map((item) => (
              <li key={item.href}>
                <a className="arrow-link" href={item.href}>
                  {item.label} <Arrow dir={item.href.startsWith('/') ? 'right' : 'up-right'} />
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <nav className="work-pager" aria-label="More case studies">
        <a className="arrow-link" href={`/work/${prev.slug}`} aria-label={`Previous case study: ${prev.display}`}>
          <Arrow dir="left" /> {prev.display}
        </a>
        <a className="arrow-link" href={`/work/${next.slug}`} aria-label={`Next case study: ${next.display}`}>
          {next.display} <Arrow />
        </a>
      </nav>
    </main>
  )
}
