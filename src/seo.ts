import {
  CREDENTIALS,
  LINKS,
  PROFILE,
  PROJECTS,
  SITE,
  type Project,
} from './content'
import { ARTICLES, WRITING_INTRO, articleBySlug } from './writing'
import type { Article } from './writing/types'

export type RouteMeta = {
  route: string
  title: string
  description: string
  canonical: string
  ogType: 'profile' | 'article' | 'website'
  article?: { published: string; updated?: string; author: string }
  noindex?: boolean
}

const HOME_DESCRIPTION =
  'Raffay Sajjad leads AI initiatives as Applied AI Engineer and Technical Lead at Trafilea and is the founder of Tiercel, based in Lahore. He builds software systems and investigates how AI agents can be evaluated and run reliably in production.'

export function projectFor(route: string): Project | undefined {
  const m = /^\/work\/([a-z-]+)$/.exec(route)
  return m ? PROJECTS.find((p) => p.slug === m[1]) : undefined
}

export function articleFor(route: string): Article | undefined {
  if (!route.startsWith('/writing/')) return undefined
  return articleBySlug(route.slice('/writing/'.length))
}

export function routeMeta(route: string): RouteMeta {
  if (route === '/writing') {
    return {
      route,
      title: `Writing — ${PROFILE.name}`,
      description: WRITING_INTRO,
      canonical: `${SITE.url}/writing`,
      ogType: 'website',
    }
  }
  const article = articleFor(route)
  if (article) {
    return {
      route,
      title: `${article.title} — ${PROFILE.name}`,
      description: article.summary,
      canonical: `${SITE.url}/writing/${article.slug}`,
      ogType: 'article',
      article: {
        published: article.published,
        updated: article.updated,
        author: article.author,
      },
      noindex: article.status === 'draft',
    }
  }
  const project = projectFor(route)
  if (project) {
    return {
      route,
      title: `${project.seo.title} | ${PROFILE.name}`,
      description: project.seo.description,
      canonical: `${SITE.url}${route}`,
      ogType: 'article',
    }
  }
  return {
    route: '/',
    title: `${PROFILE.name} — ${PROFILE.headline}`,
    description: HOME_DESCRIPTION,
    canonical: `${SITE.url}/`,
    ogType: 'profile',
  }
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** The <title> and <meta> tags for a route. Replaces <!--meta--> in the template. */
export function headTags(route: string): { title: string; meta: string } {
  const m = routeMeta(route)
  const image = `${SITE.url}/og.png`
  const imageAlt = `${PROFILE.name}, ${PROFILE.role}`
  const lines = [
    `<meta name="description" content="${esc(m.description)}" />`,
    `<meta name="author" content="${esc(PROFILE.name)}" />`,
    ...(m.noindex
      ? [`<meta name="robots" content="noindex" />`]
      : [`<meta name="robots" content="index, follow, max-image-preview:large" />`]),
    `<link rel="canonical" href="${m.canonical}" />`,
    `<meta property="og:type" content="${m.ogType}" />`,
    `<meta property="og:url" content="${m.canonical}" />`,
    `<meta property="og:site_name" content="${esc(PROFILE.name)}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(imageAlt)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    ...(m.article
      ? [
          `<meta property="article:published_time" content="${m.article.published}" />`,
          ...(m.article.updated
            ? [`<meta property="article:modified_time" content="${m.article.updated}" />`]
            : []),
          `<meta property="article:author" content="${esc(m.article.author)}" />`,
        ]
      : []),
    ...(m.ogType === 'profile'
      ? [
          `<meta property="profile:first_name" content="Raffay" />`,
          `<meta property="profile:last_name" content="Sajjad" />`,
        ]
      : []),
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:site" content="@raffaysajjad" />`,
    `<meta name="twitter:creator" content="@raffaysajjad" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<meta name="twitter:image:alt" content="${esc(imageAlt)}" />`,
  ]
  return { title: m.title, meta: lines.join('\n    ') }
}

const personRef = { '@id': `${SITE.url}/#person` }

function person() {
  return {
    '@type': 'Person',
    '@id': `${SITE.url}/#person`,
    name: PROFILE.name,
    url: `${SITE.url}/`,
    image: `${SITE.url}${PROFILE.photo}`,
    jobTitle: ['Applied AI Engineer', 'Technical Lead'],
    description: HOME_DESCRIPTION,
    email: `mailto:${PROFILE.email}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Lahore',
      addressCountry: 'PK',
    },
    worksFor: { '@type': 'Organization', name: 'Trafilea', url: 'https://trafilea.com' },
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'Lahore University of Management Sciences (LUMS)' },
      {
        '@type': 'CollegeOrUniversity',
        name: 'National University of Computer and Emerging Sciences (FAST-NUCES)',
      },
    ],
    hasCredential: CREDENTIALS.map((c) => ({
      '@type': 'EducationalOccupationalCredential',
      name: `${c.label}, ${c.detail}, ${c.year}`,
    })),
    knowsAbout: [
      'AI engineering',
      'LLM tool calling',
      'React',
      'Next.js',
      'React Native',
      'Expo',
      'TypeScript',
      'Node.js',
      'Shopify apps',
      'AWS',
    ],
    sameAs: [
      ...LINKS.map((l) => l.href),
      'https://tiercel.io',
      'https://theorg.com/org/trafilea/org-chart/raffay-sajjad',
    ],
  }
}

function breadcrumbs(route: string, project?: Project) {
  const items = [{ name: 'Home', url: `${SITE.url}/` }]
  if (project) items.push({ name: project.display, url: `${SITE.url}${route}` })
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  }
}

const CATEGORY: Record<string, string> = {
  finly: 'FinanceApplication',
  investolio: 'FinanceApplication',
  reelife: 'BusinessApplication',
}

export function buildJsonLd(route: string): object[] {
  if (route === '/writing') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: `Writing — ${PROFILE.name}`,
        url: `${SITE.url}/writing`,
        description: WRITING_INTRO,
        blogPost: ARTICLES.map((article) => ({
          '@type': 'BlogPosting',
          headline: article.title,
          description: article.summary,
          datePublished: article.published,
          dateModified: article.updated ?? article.published,
          url: `${SITE.url}/writing/${article.slug}`,
        })),
      },
    ]
  }

  const article = articleFor(route)
  if (article) {
    const url = `${SITE.url}/writing/${article.slug}`
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.summary,
        datePublished: article.published,
        dateModified: article.updated ?? article.published,
        author: {
          '@type': 'Person',
          name: article.author,
          url: `${SITE.url}/`,
        },
        mainEntityOfPage: url,
        url,
      },
    ]
  }

  const project = projectFor(route)
  if (!project) {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        url: `${SITE.url}/`,
        name: `${PROFILE.name}, ${PROFILE.headline}`,
        mainEntity: person(),
      },
    ]
  }

  const about =
    project.kind === 'product'
      ? {
          '@type': 'SoftwareApplication',
          name: project.name,
          url: project.href,
          description: project.tagline,
          applicationCategory: CATEGORY[project.slug],
          operatingSystem: project.platforms,
          author: personRef,
          ...(project.slug === 'reelife'
            ? {}
            : {
                publisher: {
                  '@type': 'Organization',
                  name: 'Tiercel',
                  url: 'https://tiercel.io',
                },
              }),
        }
      : { '@type': 'Organization', name: 'Trafilea Inc.', url: project.href }

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      url: `${SITE.url}${route}`,
      name: project.seo.title,
      description: project.seo.description,
      isPartOf: { '@type': 'WebSite', name: PROFILE.name, url: `${SITE.url}/` },
      author: person(),
      about,
    },
    { '@context': 'https://schema.org', ...breadcrumbs(route, project) },
  ]
}

/** JSON for inline <script> tags; `<` is escaped so content cannot close a tag. */
export function jsonLdScripts(route: string): string {
  return buildJsonLd(route)
    .map(
      (obj) =>
        `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2).replace(/</g, '\\u003c')}\n</script>`,
    )
    .join('\n    ')
}
