import { PROJECTS, SITE, WRITING, type Project } from '../content'
import { CLIPS } from '../clips'
import { Arrow } from '../components/Bits'
import { Device, MotionToggle } from '../components/Device'
import './work.css'

export default function Work({ project }: { project: Project }) {
  const projectIndex = PROJECTS.findIndex((p) => p.slug === project.slug)
  const prev = projectIndex >= 0 ? PROJECTS[(projectIndex - 1 + PROJECTS.length) % PROJECTS.length] : undefined
  const next = projectIndex >= 0 ? PROJECTS[(projectIndex + 1) % PROJECTS.length] : undefined
  const notes = project.notes
    .map((slug) => WRITING.find((w) => w.slug === slug))
    .filter((w): w is NonNullable<typeof w> => !!w)
  const evidence = [
    ...(project.evidence ?? []),
    ...notes.map((n) => ({ label: n.title, href: n.href ?? `${SITE.notesBase}/${n.slug}` })),
  ].filter((item, i, all) => all.findIndex((other) => other.href === item.href) === i)
  const hasDevices = project.devices.length > 0

  return (
    <main id="main" className="work-page">
      <div className="work-shell">
        <nav className="work-crumbs mono" aria-label="Breadcrumb">
          <a href="/#work">
            <Arrow dir="left" /> All work
          </a>
        </nav>

        <header className="work-head">
          <p className="work-eyebrow mono">
            {project.kind} · {project.period}
          </p>
          <h1 className="work-title">{project.display}</h1>
          <p className="work-summary">{project.tagline}</p>

          <dl className="work-meta">
            <div>
              <dt className="mono">Role</dt>
              <dd>{project.role}</dd>
            </div>
            {project.caseStatus ? (
              <div>
                <dt className="mono">Status</dt>
                <dd>{project.caseStatus}</dd>
              </div>
            ) : null}
            {project.stack.length ? (
              <div>
                <dt className="mono">Stack</dt>
                <dd>{project.stack.join(' · ')}</dd>
              </div>
            ) : null}
            {project.platforms ? (
              <div>
                <dt className="mono">Platforms</dt>
                <dd>{project.platforms}</dd>
              </div>
            ) : null}
          </dl>

          {project.href && project.hrefLabel ? (
            <p className="work-external">
              <a href={project.href}>
                {project.hrefLabel} <Arrow dir="up-right" />
              </a>
            </p>
          ) : null}
        </header>

        {project.problemStatement ? (
          <section className="work-section" aria-labelledby="problem-h">
            <h2 id="problem-h" className="work-h2">
              Problem and constraints
            </h2>
            <p className="work-problem">{project.problemStatement}</p>
          </section>
        ) : null}

        {hasDevices ? (
          <div className="work-media-wrap">
            <div className="work-media">
              {project.devices.map((d) => {
                const clip = CLIPS[d.clip]
                return (
                  <figure key={d.clip} className="work-figure">
                    <Device kind={d.kind} clip={clip} />
                    <figcaption className="work-caption">{clip.alt}</figcaption>
                  </figure>
                )
              })}
            </div>
            <div className="work-media-controls">
              <MotionToggle />
            </div>
          </div>
        ) : null}

        {project.contribution?.length ? (
          <section className="work-section" aria-labelledby="contribution-h">
            <h2 id="contribution-h" className="work-h2">
              What I did
            </h2>
            <ul className="work-list">
              {project.contribution.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {project.projects?.length ? (
          <section className="work-section" aria-labelledby="projects-h">
            <h2 id="projects-h" className="work-h2">
              Selected projects
            </h2>
            <div className="work-projects">
              {project.projects.map((item) => (
                <div key={item.title} className="work-project">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {project.decisions?.length ? (
          <section className="work-section" aria-labelledby="decisions-h">
            <h2 id="decisions-h" className="work-h2">
              Decisions and trade-offs
            </h2>
            <div className="work-decisions">
              {project.decisions.map((decision) => (
                <div key={decision.title} className="work-decision">
                  <h3>{decision.title}</h3>
                  <p>{decision.body}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {project.outcomes.length ? (
          <section className="work-section" aria-labelledby="results-h">
            <h2 id="results-h" className="work-h2">
              Results
            </h2>
            <dl className="work-results">
              {project.outcomes.map((outcome) => (
                <div key={outcome.label}>
                  <dt>{outcome.figure}</dt>
                  <dd>{outcome.label}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {project.limits?.length ? (
          <section className="work-section" aria-labelledby="limits-h">
            <h2 id="limits-h" className="work-h2">
              Limits and open questions
            </h2>
            <ul className="work-list">
              {project.limits.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {evidence.length ? (
          <section className="work-section" aria-labelledby="evidence-h">
            <h2 id="evidence-h" className="work-h2">
              Evidence
            </h2>
            <ul className="work-links">
              {evidence.map((item) => (
                <li key={item.href}>
                  <a href={item.href} target="_blank" rel="noopener">
                    {item.label} <Arrow dir="up-right" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {prev && next ? (
          <nav className="work-pager" aria-label="More case studies">
            <a
              className="work-pager-link work-pager-prev"
              href={`/work/${prev.slug}`}
              aria-label={`Previous case study: ${prev.display}`}
            >
              <Arrow dir="left" />
              <span>{prev.display}</span>
            </a>
            <a
              className="work-pager-link work-pager-next"
              href={`/work/${next.slug}`}
              aria-label={`Next case study: ${next.display}`}
            >
              <span>{next.display}</span>
              <Arrow />
            </a>
          </nav>
        ) : null}
      </div>
    </main>
  )
}
