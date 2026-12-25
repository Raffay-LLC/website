import {
  CREDENTIALS,
  LINKS,
  NOW,
  PROFILE,
  PROJECTS,
  QA_LIST,
  SITE,
  SKILLS,
  TIMELINE,
  WRITING,
  type Span,
} from './content'
import { ARTICLES } from './writing'

function plain(spans: Span[]): string {
  return spans.map((s) => (typeof s === 'string' ? s : s.text)).join('')
}

/**
 * The only knowledge the "Ask about my work" function may use. Generated from
 * content.ts at build time (scripts/prerender.mjs writes it to
 * netlify/functions/knowledge.json), so answers cannot drift from the page.
 */
export function buildKnowledge() {
  const publishedArticles = ARTICLES.filter((article) => article.status === 'published').map(
    (article) => ({
      slug: article.slug,
      title: article.title,
      summary: article.summary,
      published: article.published,
      updated: article.updated,
      category: article.category,
      tags: article.tags,
      kind: article.kind,
      url: `${SITE.url}/writing/${article.slug}`,
    }),
  )

  return {
    generatedFrom: 'src/content.ts',
    person: {
      name: PROFILE.name,
      title: PROFILE.role,
      summary: PROFILE.lede,
      affiliations: PROFILE.affiliations,
      focus: PROFILE.focus,
      location: PROFILE.location,
      email: PROFILE.email,
      website: SITE.url,
      links: LINKS.map((l) => ({ label: l.label, url: l.href })),
    },
    company: {
      name: 'Tiercel',
      url: 'https://tiercel.io',
      about:
        'An independent software company where Raffay builds and runs his own products, including Finly and Investolio.',
    },
    projects: PROJECTS.map((p) => ({
      name: p.display,
      ...(p.name !== p.display ? { officialName: p.name } : {}),
      kind: p.kind,
      period: p.period,
      role: p.role,
      status: p.status.label,
      caseStatus: p.caseStatus,
      problemStatement: p.problemStatement,
      platforms: p.platforms,
      link: p.href,
      page: `${SITE.url}/work/${p.slug}`,
      tagline: p.tagline,
      problem: p.problem,
      impact: p.impact,
      contribution: p.contribution,
      projects: p.projects,
      otherWork: p.otherWork,
      built: p.built,
      decisions: p.decisions,
      limits: p.limits,
      evidence: p.evidence,
      stack: p.stack,
    })),
    experience: TIMELINE.map((t) => ({
      organization: t.org,
      role: t.role,
      place: t.place,
      period: t.period,
      steps: t.steps,
      impact: t.impact,
      stack: t.stack,
    })),
    education: CREDENTIALS.map((c) => ({
      credential: c.label,
      institution: c.detail,
      year: c.year,
    })),
    skills: SKILLS.map((s) => ({ area: s.label, items: s.items })),
    now: NOW.map((n) => ({ date: n.date, doing: n.tag, text: plain(n.body) })),
    writing: WRITING.map((w) => ({
      title: w.title,
      date: w.date,
      url: w.href ?? `${SITE.notesBase}/${w.slug}`,
      publisher: w.publisher,
      kind: w.kind,
    })),
    ...(publishedArticles.length > 0 ? { articles: publishedArticles } : {}),
    commonQuestions: QA_LIST.map((q) => ({
      question: q.question,
      answer: q.answer,
    })),
  }
}
