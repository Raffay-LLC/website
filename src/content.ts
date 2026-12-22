/**
 * All site content lives here. The components only render it, and
 * src/knowledge.ts derives the JSON that the "Ask about my work" function is
 * grounded in, so the page and the answers cannot drift apart.
 */

/** Inline content: plain text or a link. */
export type Span = string | { text: string; href: string }

export type DeviceKind = 'iphone' | 'android'

export type Clip = {
  id: string
  mp4: string
  webm: string
  poster: string
  alt: string
  /** Second to start from. */
  start?: number
}

export type Profile = {
  name: string
  role: string
  /** Plain-language description, used in titles, meta and JSON-LD. */
  headline: string
  location: string
  lede: string
  affiliations: string
  focus: string[]
  timeZone: string
  email: string
  url: string
  photo: string
  photoAlt: string
  updated: string
  updatedIso: string
}

export type Outcome = { figure: string; label: string }

export type ProjectSlug = 'finly' | 'investolio' | 'reelife' | 'trafilea'

export type Project = {
  slug: ProjectSlug
  name: string
  /** Short display name, set large. */
  display: string
  /** One line under the name. */
  tagline: string
  kind: 'product' | 'employer'
  period: string
  role: string
  status: { label: string; live: boolean }
  /** Where the work lives. */
  href: string
  hrefLabel: string
  platforms: string
  /** The problem it addresses. */
  problem: string[]
  /** What was built, as architecture bullets. */
  built: string[]
  stack: string[]
  outcomes: Outcome[]
  /** Case-study status line. Mirrors status.label. */
  caseStatus?: string
  /** Short case-study problem statement. */
  problemStatement?: string
  /** What Raffay personally did. */
  contribution?: string[]
  /** Concrete architecture or product decisions and their trade-offs. */
  decisions?: { title: string; body: string }[]
  /** Unresolved questions or limitations. */
  limits?: string[]
  /** Publicly accessible sources for this case study. */
  evidence?: { label: string; href: string }[]
  /** Solid colour world for the card and the page header. No gradients. */
  theme: { bg: string; ink: string; mute: string; rule: string }
  /** Which real recordings play on which frame; none means a typographic card. */
  devices: { kind: DeviceKind; clip: string }[]
  /** Slugs of related field notes on tiercel.io/notes. */
  notes: string[]
  seo: { title: string; description: string }
}

export type TimelineEntry = {
  org: string
  orgHref?: string
  role: string
  place: string
  period: string
  /** ISO year-month, for the <time> element. */
  from: string
  to: string | null
  impact: string
  stack: string[]
  projectSlug?: ProjectSlug
}

export type Credential = {
  label: string
  detail: string
  year: string
  /** Optional small badge, e.g. a medal. */
  badge?: string
}

export type NowTag = 'building' | 'shipping' | 'writing'

export type NowEntry = {
  date: string
  iso: string
  tag: NowTag
  body: Span[]
}

export type WritingEntry = {
  title: string
  slug: string
  /** ISO date, YYYY-MM-DD. */
  date: string
  publisher?: string
  href?: string
  kind?: 'technical-note'
}

export type LinkEntry = { label: string; href: string; handle: string }

export type QA = {
  /** Stable id. */
  id: string
  question: string
  answer: string
  /** Lower-case words that route a free-text question here when no live model is available. */
  keywords: string[]
}

const INVESTOLIO_URL = 'https://tiercel.io/products/investolio'

export const SITE = {
  url: 'https://raffaysajjad.com',
  /** Where the field notes live. */
  notesBase: 'https://tiercel.io/notes',
  /** Sitemap <lastmod>. Bump together with PROFILE.updated. */
  lastmod: '2026-12-22',
}

export const PROFILE: Profile = {
  name: 'Raffay Sajjad',
  role: 'Technical Lead & Applied AI Engineer',
  headline: 'Technical Lead & Applied AI Engineer',
  location: 'Lahore, Pakistan',
  lede: 'I lead engineering teams and build software systems. My current work explores how AI agents and models can be evaluated, deployed and operated reliably inside businesses.',
  affiliations: 'Technical Lead at Trafilea · Founder of Tiercel · Lahore, Pakistan',
  focus: [
    'Evaluating model and tool behaviour on real business tasks',
    'Agent reliability: retries, partial operations and stale state',
    'AI workflow economics: model selection, cost and human review',
  ],
  timeZone: 'Asia/Karachi',
  email: 'contact@raffaysajjad.com',
  url: SITE.url,
  photo: '/founder.webp',
  photoAlt:
    'Portrait of Raffay Sajjad, Technical Lead & Applied AI Engineer and founder of Tiercel, in a navy blazer and black sweater',
  updated: 'December 2026',
  updatedIso: '2026-12-22',
}

/** Hero copy. */
export const HERO = {
  kicker: 'Raffay Sajjad, Technical Lead & Applied AI Engineer',
  line: ['The model call is the easy part.', 'I build the rest.'],
  sub: [
    'I ship AI products end to end: the app, the server, the model calls, the billing and the App Store listing. ',
    'Seven years building for other companies, now my own through ',
  ] as const,
}

export type ShippingRow = {
  slug: ProjectSlug
  name: string
  state: 'live' | 'beta'
  status: string
  line: string
}

/** The "Currently shipping" ledger. */
export const SHIPPING: ShippingRow[] = [
  {
    slug: 'finly',
    name: 'Finly',
    state: 'live',
    status: 'Live on iOS and Android',
    line: 'AI expense tracker. Voice, receipts, statements.',
  },
  {
    slug: 'investolio',
    name: 'Investolio',
    state: 'beta',
    status: 'In beta',
    line: 'Dividend and portfolio tracker.',
  },
  {
    slug: 'reelife',
    name: 'Reelife',
    state: 'live',
    status: 'Shopify app',
    line: 'A Shopify app built with a Remix frontend and the Shopify Billing API.',
  },
]

export type AnatomyStep = { label: string; what: string; tech: string }

/**
 * "Anatomy of one of my products": the five layers I own on a single product,
 * drawn from Finly.
 */
export const ANATOMY: AnatomyStep[] = [
  {
    label: 'App',
    what: 'One codebase for iPhone and Android.',
    tech: 'React Native, Expo, TypeScript',
  },
  {
    label: 'Server',
    what: 'The API, the queues, the data.',
    tech: 'Node, Express, Postgres, Prisma, Redis, BullMQ',
  },
  {
    label: 'Models',
    what: 'Voice, vision and a tool-calling assistant.',
    tech: 'OpenAI and Anthropic, Whisper',
  },
  {
    label: 'Billing',
    what: 'Subscriptions on mobile and on Shopify.',
    tech: 'In-app subscriptions, Shopify Billing API',
  },
  {
    label: 'Release',
    what: 'Store listing, then updates over the air.',
    tech: 'App Store, Google Play, self-hosted OTA on Railway',
  },
]

const TRAFILEA_CONTRIBUTION = [
  'Lead and mentor the engineers in the Business Support area',
  'Own technical direction, reviews and delivery for the systems the team runs',
  'Keep production reliable: incident response, operational fixes and the follow-up work that prevents repeats',
  "Take part in Trafilea's applied AI initiatives, from evaluating where models help to putting them into real workflows",
  'Before leading the team, built and optimised React and Next.js frontends and moved applications onto AWS EC2 with Docker',
]

const TRAFILEA_PROBLEM =
  'Trafilea runs several direct-to-consumer commerce brands. The Business Support area builds and maintains the internal and customer-facing systems those brands depend on, where changes ship continuously and production problems cost money quickly.'

export const PROJECTS: Project[] = [
  {
    slug: 'finly',
    name: 'Finly: Budget Expense Tracker',
    display: 'Finly',
    tagline: 'An AI expense tracker for iPhone and Android.',
    kind: 'product',
    period: '2025–now',
    role: 'Founder, Tiercel',
    status: { label: 'Live on iOS and Android', live: true },
    href: 'https://heyfinly.com',
    hrefLabel: 'heyfinly.com',
    platforms: 'iPhone, Android',
    problem: [
      'Expense trackers ask for a lot of typing or for your bank login, and people stop logging after a week. Finly makes entry nearly free: say it, photograph it, or import a statement, then confirm.',
    ],
    built: [
      'Voice entry, receipt scanning and PDF or CSV statement import, each turning raw input into draft transactions.',
      'Receipt scanning is one vision-model call that returns a JSON array of drafts, matched to the user’s own categories. Nothing saves until the user confirms.',
      'A tool-calling assistant that confirms before it writes. The model proposes; the server holds the action behind a short-lived token until the user taps confirm.',
      'A React Native and Expo app for iPhone and Android, talking to a Node and Express API on Postgres with Prisma.',
      'Statement imports run as background jobs on Redis and BullMQ, so a big PDF never blocks the app.',
      'OpenAI and Anthropic models behind the API, with Whisper for voice.',
      'A self-hosted over-the-air update server on Railway, so fixes reach users without a store review.',
    ],
    stack: [
      'React Native',
      'Expo',
      'Node',
      'Express',
      'Postgres',
      'Prisma',
      'Redis',
      'BullMQ',
      'OpenAI',
      'Anthropic',
      'Railway',
    ],
    outcomes: [],
    caseStatus: 'Live on iOS and Android',
    problemStatement:
      'Expense trackers ask for a lot of typing or for your bank login, and people stop logging after a week. Finly makes entry nearly free: say it, photograph it, or import a statement, then confirm.',
    contribution: [
      'Built the React Native and Expo app for iPhone and Android, with a Node and Express API on Postgres',
      'Implemented voice entry, receipt scanning and PDF or CSV statement import, each turning raw input into draft transactions',
      'Built the tool-calling assistant and the confirm-before-write flow that holds model actions behind a short-lived token',
      'Added background statement-import jobs on Redis and BullMQ and a self-hosted over-the-air update server on Railway',
    ],
    decisions: [
      {
        title: 'Confirm before write',
        body: 'The model proposes an action, and the server holds the write behind a short-lived token until the user confirms. This adds a confirmation step to writes in exchange for keeping the user in control of their data.',
      },
      {
        title: 'Receipt scanning as one structured call',
        body: 'Receipt scanning makes one vision-model call that returns a JSON array of drafts matched to the user’s own categories. Drafts are not saved until the user confirms.',
      },
      {
        title: 'Background statement imports',
        body: 'Statement imports run as jobs on Redis and BullMQ so a large PDF never blocks the app. The queue adds infrastructure in exchange for keeping the app responsive.',
      },
    ],
    limits: ['No public outcome metrics are published for Finly.'],
    evidence: [
      { label: 'heyfinly.com', href: 'https://heyfinly.com' },
      {
        label: 'Receipt scanning in production',
        href: 'https://tiercel.io/notes/receipt-scanning-in-production',
      },
      {
        label: 'Confirm before you write: a tool-calling assistant for money',
        href: 'https://tiercel.io/notes/confirm-before-you-write-a-tool-calling-assistant-for-money',
      },
    ],
    theme: { bg: '#2E2A8C', ink: '#F5F5F2', mute: '#C3C0F0', rule: '#5450B4' },
    devices: [
      { kind: 'iphone', clip: 'finly-voice' },
      { kind: 'android', clip: 'finly-categories' },
    ],
    notes: ['receipt-scanning-in-production', 'confirm-before-you-write-a-tool-calling-assistant-for-money', 'shipping-an-expo-app-with-self-hosted-ota-updates'],
    seo: {
      title: 'Finly: an AI expense tracker for iPhone and Android',
      description:
        'Finly: Budget Expense Tracker is an AI expense tracker for iPhone and Android. Voice entry, receipt scanning, statement import and an assistant that confirms before it writes.',
    },
  },
  {
    slug: 'investolio',
    name: 'Investolio',
    display: 'Investolio',
    tagline: 'A dividend and portfolio tracker.',
    kind: 'product',
    period: '2026–now',
    role: 'Built end to end',
    status: { label: 'In beta', live: false },
    href: INVESTOLIO_URL,
    hrefLabel: 'tiercel.io/products/investolio',
    platforms: 'Not published',
    problem: [
      'Dividend investors keep asking what they will be paid, and when. The answer lives across brokerage statements and spreadsheets, and it needs prices from a data feed that is not free.',
    ],
    built: [
      'An Interactive Brokers sync, so a portfolio arrives without retyping a position.',
      'Offline-first: the app reads from an on-device cache, opens with no connection and syncs in the background.',
      'A market-data service of its own, with no API keys: prices, dividends and FX from free public sources, each with an ordered fallback, stored in Postgres.',
      'Dividends are merged from two sources, with a tolerance so a one-day ex-date disagreement is not counted twice.',
      'A dividend calendar, income forecasts and a per-holding dividend rating.',
      'One Expo and React Native codebase.',
    ],
    stack: ['React Native', 'Expo', 'TypeScript', 'Node', 'Postgres'],
    outcomes: [],
    caseStatus: 'In beta',
    problemStatement:
      'Dividend investors keep asking what they will be paid, and when. The answer lives across brokerage statements and spreadsheets, and it needs prices from a data feed that is not free.',
    contribution: [
      'Built an Interactive Brokers sync so a portfolio arrives without retyping a position',
      'Built an offline-first app that reads from an on-device cache, opens with no connection and syncs in the background',
      'Built a market-data service with no API keys: prices, dividends and FX from free public sources, each with an ordered fallback, stored in Postgres',
      'Merged dividends from two sources with a tolerance so a one-day ex-date disagreement is not counted twice',
      'Built a dividend calendar, income forecasts and a per-holding dividend rating',
    ],
    decisions: [
      {
        title: 'Keyless market data with ordered fallbacks',
        body: 'The market-data service uses free public sources, each with an ordered fallback, stored in Postgres. This avoids API keys and their cost, at the price of relying on public sources and handling fallbacks when one is unavailable.',
      },
      {
        title: 'Tolerant dividend merge',
        body: 'Dividends are merged from two sources with a tolerance so a one-day ex-date disagreement is not counted twice. The trade-off is accepting a small timing window instead of treating every source difference as an error.',
      },
      {
        title: 'Offline-first cache',
        body: 'The app reads from an on-device cache, opens with no connection and syncs in the background. This keeps the app usable offline in exchange for handling sync in the background.',
      },
    ],
    limits: [
      'The product is in beta.',
      'Supported platforms are not published here.',
      'No public outcome metrics are published for Investolio.',
    ],
    evidence: [
      {
        label: 'A market-data service with no API keys',
        href: 'https://tiercel.io/notes/a-market-data-service-with-no-api-keys',
      },
      { label: 'tiercel.io/products/investolio', href: 'https://tiercel.io/products/investolio' },
    ],
    theme: { bg: '#0B4D3C', ink: '#F5F5F2', mute: '#A9D8C6', rule: '#2F7561' },
    devices: [{ kind: 'iphone', clip: 'investolio-demo' }],
    notes: ['a-market-data-service-with-no-api-keys'],
    seo: {
      title: 'Investolio: a dividend tracker with its own market-data service',
      description:
        'Investolio is a dividend and portfolio tracker, now in beta. It syncs with Interactive Brokers, works offline and runs on its own keyless market-data service.',
    },
  },
  {
    slug: 'reelife',
    name: 'Reelife',
    display: 'Reelife',
    tagline: 'A Shopify app.',
    kind: 'product',
    period: 'Jun 2023–now',
    role: 'Developer',
    status: { label: 'Shopify app', live: true },
    href: 'https://apps.shopify.com/reelife',
    hrefLabel: 'apps.shopify.com/reelife',
    platforms: 'Shopify',
    problem: ['Reelife is a Shopify app built with a Remix frontend and the Shopify Billing API.'],
    built: [
      'A Remix frontend.',
      'Nest.js microservices behind it, packaged with Docker and run on Kubernetes.',
      'Hosted on AWS.',
      'Subscriptions through the Shopify Billing API.',
    ],
    stack: ['Remix', 'Nest.js', 'AWS', 'Docker', 'Kubernetes', 'Shopify Billing API'],
    outcomes: [],
    caseStatus: 'Shopify app',
    problemStatement: 'Reelife is a Shopify app built with a Remix frontend and the Shopify Billing API.',
    contribution: [
      'Built a Shopify app with a Remix frontend and the Shopify Billing API',
      'Built Nest.js microservices behind it, packaged with Docker and run on Kubernetes on AWS',
    ],
    decisions: [
      {
        title: 'Remix frontend with Shopify Billing',
        body: 'The app uses a Remix frontend and handles subscriptions through the Shopify Billing API.',
      },
      {
        title: 'Microservices on Kubernetes',
        body: 'Nest.js microservices are packaged with Docker and run on Kubernetes on AWS. Splitting services adds operational overhead in exchange for keeping each service separate.',
      },
    ],
    limits: ['This page covers the engineering only; product details are not published here.'],
    evidence: [{ label: 'apps.shopify.com/reelife', href: 'https://apps.shopify.com/reelife' }],
    theme: { bg: '#F0E7D6', ink: '#14130F', mute: '#5C5748', rule: '#CFC3AB' },
    devices: [],
    notes: [],
    seo: {
      title: 'Reelife: a Shopify app',
      description:
        'Reelife is a Shopify app built by Raffay Sajjad with a Remix frontend, Nest.js microservices on AWS and Kubernetes, and the Shopify Billing API.',
    },
  },
  {
    slug: 'trafilea',
    name: 'Trafilea',
    display: 'Trafilea',
    tagline: 'Technical lead in the Business Support area.',
    kind: 'employer',
    period: 'July 2022 – present',
    role: 'Technical Lead, Business Support',
    status: { label: 'Employer work · Technical Lead since 2025', live: true },
    href: 'https://trafilea.com',
    hrefLabel: 'trafilea.com',
    platforms: 'Web, remote from Lahore, Pakistan',
    problem: [TRAFILEA_PROBLEM],
    built: TRAFILEA_CONTRIBUTION,
    stack: ['React', 'Next.js', 'GraphQL', 'REST', 'AWS EC2', 'Docker'],
    outcomes: [],
    caseStatus: 'Employer work · Technical Lead since 2025',
    problemStatement: TRAFILEA_PROBLEM,
    contribution: TRAFILEA_CONTRIBUTION,
    decisions: [
      {
        title: 'Public detail is limited',
        body: 'This is employer work. I describe the shape of the work here, not internal systems, data or results.',
      },
    ],
    limits: ['Specific outcomes, metrics and internal architecture are confidential and are not published here.'],
    evidence: [],
    theme: { bg: '#14130F', ink: '#F4F1EA', mute: '#A9A598', rule: '#3A3830' },
    devices: [],
    notes: [],
    seo: {
      title: 'Trafilea: technical lead in Business Support',
      description:
        "Raffay Sajjad is Technical Lead, Business Support at Trafilea. He joined Trafilea's engineering team in July 2022 and moved into technical leadership in 2025. He leads engineers in the Business Support area, owns technical direction and delivery for commerce-facing systems, keeps production healthy and takes part in the company's applied AI initiatives.",
    },
  },
]

export const TIMELINE: TimelineEntry[] = [
  {
    org: 'Tiercel',
    orgHref: 'https://tiercel.io',
    role: 'Founder',
    place: 'Lahore, Pakistan',
    period: '2026–now',
    from: '2026',
    to: null,
    impact:
      'Founder of Tiercel (2026), an independent software company where I build and run my own products, including Finly and Investolio.',
    stack: ['React Native', 'Expo', 'Node', 'Postgres', 'LLM APIs'],
  },
  {
    org: 'Trafilea',
    orgHref: 'https://trafilea.com',
    role: 'Technical Lead, Business Support',
    place: 'Lahore, Pakistan · Remote',
    period: 'July 2022 – present',
    from: '2022-07',
    to: null,
    impact:
      "Joined Trafilea's engineering team in July 2022 and moved into technical leadership in 2025. I lead engineers in the Business Support area, own technical direction and delivery for commerce-facing systems, keep production healthy, and take part in the company's applied AI initiatives.",
    stack: ['React', 'Next.js', 'GraphQL', 'AWS', 'Docker'],
    projectSlug: 'trafilea',
  },
  {
    org: 'Reelife',
    orgHref: 'https://apps.shopify.com/reelife',
    role: 'Developer',
    place: 'Shopify App Store',
    period: 'Jun 2023–now',
    from: '2023-06',
    to: null,
    impact: 'Built a Shopify app with a Remix frontend and the Shopify Billing API.',
    stack: ['Remix', 'Nest.js', 'AWS', 'Kubernetes'],
    projectSlug: 'reelife',
  },
  {
    org: 'Planto Ltd.',
    role: 'Senior Frontend Engineer',
    place: 'Hong Kong SAR',
    period: 'Apr–Oct 2022',
    from: '2022-04',
    to: '2022-10',
    impact:
      'Worked on a financial management app: improved UI responsiveness, a class-to-hooks migration and a testing strategy.',
    stack: ['React', 'React Native'],
  },
  {
    org: 'Netsol Technologies',
    role: 'Senior Software Engineer',
    place: 'Lahore, Pakistan',
    period: 'Jan 2021–Apr 2022',
    from: '2021-01',
    to: '2022-04',
    impact: 'Shipped software, reviewed code and improved interface responsiveness.',
    stack: ['React', 'Next.js'],
  },
  {
    org: 'Power Information Technology Company',
    role: 'Software Engineer',
    place: 'Lahore, Pakistan',
    period: 'Apr 2019–Dec 2020',
    from: '2019-04',
    to: '2020-12',
    impact: 'Built B2B apps and wrote functional requirement specifications for more than ten projects.',
    stack: [],
  },
]

export const CREDENTIALS: Credential[] = [
  {
    label: 'MS Computer Science',
    detail: 'LUMS',
    year: '2022',
  },
  {
    label: 'Undergraduate degree, FAST-NUCES',
    detail: 'Bronze Medal · 2020',
    year: '2020',
  },
]

export type SkillGroup = { label: string; items: string[] }

export const SKILLS: SkillGroup[] = [
  {
    label: 'Product',
    items: ['React', 'Next.js', 'Remix', 'React Native', 'Expo', 'TypeScript'],
  },
  {
    label: 'Server and infra',
    items: ['Node', 'Nest', 'Express', 'GraphQL', 'AWS', 'Docker', 'Kubernetes', 'CI/CD'],
  },
  {
    label: 'AI in production',
    items: [
      'OpenAI and Anthropic tool calling',
      'Vision extraction',
      'Whisper',
    ],
  },
  {
    label: 'Practice',
    items: ['Cursor', 'Claude Code', 'Codex', 'Team leadership'],
  },
]

export const NOW: NowEntry[] = [
  {
    date: 'Oct 2026',
    iso: '2026-10',
    tag: 'building',
    body: [
      { text: 'Investolio', href: INVESTOLIO_URL },
      ', a dividend and portfolio tracker now in beta, and my own products at ',
      { text: 'Tiercel', href: 'https://tiercel.io' },
      '.',
    ],
  },
  {
    date: 'Oct 2026',
    iso: '2026-10',
    tag: 'shipping',
    body: [
      { text: 'Finly', href: 'https://heyfinly.com' },
      ', my AI expense tracker for iPhone and Android.',
    ],
  },
  {
    date: 'Oct 2026',
    iso: '2026-10',
    tag: 'writing',
    body: [
      'Receipt scanning, assistants that confirm before they write, and market data without API keys, on ',
      { text: 'the Tiercel journal', href: SITE.notesBase },
      '.',
    ],
  },
]

/**
 * Notes published on tiercel.io/notes. The four field notes first, then the
 * older notes, newest first. Titles and slugs come from tiercel-labs.
 */
export const WRITING: WritingEntry[] = [
  {
    title: 'Receipt scanning in production',
    slug: 'receipt-scanning-in-production',
    date: '2026-10-19',
    publisher: 'Tiercel',
    href: 'https://tiercel.io/notes/receipt-scanning-in-production',
    kind: 'technical-note',
  },
  {
    title: 'Confirm before you write: a tool-calling assistant for money',
    slug: 'confirm-before-you-write-a-tool-calling-assistant-for-money',
    date: '2026-10-19',
    publisher: 'Tiercel',
    href: 'https://tiercel.io/notes/confirm-before-you-write-a-tool-calling-assistant-for-money',
    kind: 'technical-note',
  },
  {
    title: 'A market-data service with no API keys',
    slug: 'a-market-data-service-with-no-api-keys',
    date: '2026-10-19',
    publisher: 'Tiercel',
    href: 'https://tiercel.io/notes/a-market-data-service-with-no-api-keys',
    kind: 'technical-note',
  },
  {
    title: 'Shipping an Expo app with self-hosted OTA updates',
    slug: 'shipping-an-expo-app-with-self-hosted-ota-updates',
    date: '2026-10-19',
    publisher: 'Tiercel',
    href: 'https://tiercel.io/notes/shipping-an-expo-app-with-self-hosted-ota-updates',
    kind: 'technical-note',
  },
  {
    title: 'Decision models vs chat models in a real workflow.',
    slug: 'decision-models-vs-chat-models-in-workflows',
    date: '2026-09-18',
    publisher: 'Tiercel',
    href: 'https://tiercel.io/notes/decision-models-vs-chat-models-in-workflows',
    kind: 'technical-note',
  },
  {
    title: 'Local models when data cannot leave.',
    slug: 'local-models-when-data-cannot-leave',
    date: '2026-01-20',
    publisher: 'Tiercel',
    href: 'https://tiercel.io/notes/local-models-when-data-cannot-leave',
    kind: 'technical-note',
  },
]

export const LINKS: LinkEntry[] = [
  { label: 'GitHub', href: 'https://github.com/RaffaySajjad', handle: 'RaffaySajjad' },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/raffay-sajjad',
    handle: 'raffay-sajjad',
  },
  { label: 'X', href: 'https://x.com/RaffaySajjad', handle: '@raffaysajjad' },
]

/** Tiercel products and contact. */
export const PARTNER = {
  heading: 'Tiercel',
  lead: 'Tiercel is an independent software company where I build and run my own products, including Finly and Investolio.',
  cta: { text: 'Visit Tiercel', href: 'https://tiercel.io' },
  shapes: [] as { title: string; body: string }[],
}

/** Ask about my work. */
export const ASK = {
  heading: 'Ask about my work',
  lead: 'Curious about my experience, my products or my writing? Ask away.',
  /** Tiny label beside the input. */
  label: 'AI · answers from my work',
  placeholder: 'What would you like to know?',
  chips: [
    'What has Raffay shipped?',
    'What’s his experience with AI in production?',
    'Where has he worked?',
    'What stack does he use?',
  ],
  maxQuestionLength: 280,
}

/**
 * Answers for the suggested questions. They back the Ask box when the live
 * model is not reachable and are part of the knowledge file. They are written
 * from the content above and nothing else.
 */
export const QA_LIST: QA[] = [
  {
    id: 'shipped',
    question: 'What has Raffay shipped?',
    answer:
      'Finly (2025 to now) is an AI expense tracker for iPhone and Android with voice entry, receipt scanning, PDF and CSV statement import and an assistant that confirms before it writes. Investolio (2026 to now, in beta) is a dividend and portfolio tracker. Reelife (June 2023 to now) is a Shopify app built with a Remix frontend and the Shopify Billing API. He also leads engineering at Trafilea, and worked at Planto and Netsol.',
    keywords: ['shipped', 'built', 'ship', 'products', 'product', 'apps', 'made', 'finly', 'investolio', 'reelife', 'portfolio', 'projects', 'work'],
  },
  {
    id: 'ai',
    question: 'What’s his experience with AI in production?',
    answer:
      'Finly runs LLM features in production: voice entry with Whisper, receipt scanning with a vision model that returns draft transactions, PDF and CSV statement import, and a tool-calling assistant that confirms before it writes. It uses OpenAI and Anthropic models behind a Node API. He writes about it on the Tiercel journal, including receipt scanning in production and assistants that confirm before they write.',
    keywords: ['ai', 'llm', 'llms', 'model', 'models', 'openai', 'anthropic', 'claude', 'gpt', 'whisper', 'vision', 'production', 'agent', 'assistant', 'tool', 'machine', 'learning'],
  },
  {
    id: 'tiercel',
    question: 'What is Tiercel?',
    answer:
      'Tiercel (2026) is an independent software company where he builds and runs his own products, including Finly and Investolio. The way to get in touch is contact@raffaysajjad.com.',
    keywords: ['tiercel', 'company', 'founder', 'products', 'product', 'finly', 'investolio', 'business', 'work'],
  },
  {
    id: 'stack',
    question: 'What stack does he use?',
    answer:
      'On the front end: React, Next.js, Remix, React Native with Expo, and TypeScript. On the back end: Node, Nest and Express, GraphQL, Postgres with Prisma, and Redis with BullMQ. For infrastructure: AWS, Docker, Kubernetes, CI/CD and Railway. For AI: OpenAI and Anthropic tool calling, vision extraction and Whisper. He also builds with Cursor, Claude Code and Codex.',
    keywords: ['stack', 'tech', 'technology', 'technologies', 'tools', 'languages', 'language', 'react', 'typescript', 'node', 'aws', 'docker', 'kubernetes', 'framework', 'frameworks', 'uses', 'use'],
  },
  {
    id: 'experience',
    question: 'Where has he worked?',
    answer:
      'Trafilea (July 2022 to present, Lahore, remote) as Technical Lead, Business Support. Planto Ltd. in Hong Kong SAR (April to October 2022) as Senior Frontend Engineer. Netsol Technologies in Lahore (January 2021 to April 2022) as Senior Software Engineer. Power Information Technology Company in Lahore (April 2019 to December 2020) as a Software Engineer. Since 2026 he is also the founder of Tiercel.',
    keywords: ['worked', 'work', 'experience', 'career', 'employer', 'employers', 'trafilea', 'planto', 'netsol', 'power', 'job', 'jobs', 'history', 'years', 'role', 'lead', 'leadership', 'team'],
  },
  {
    id: 'education',
    question: 'Where did he study?',
    answer:
      'An MS in Computer Science from LUMS (2022), and an undergraduate degree from FAST-NUCES (2020) with a Bronze Medal.',
    keywords: ['study', 'studied', 'education', 'degree', 'university', 'lums', 'fast', 'nuces', 'school', 'college', 'masters', 'bachelor', 'medal', 'graduated'],
  },
  {
    id: 'where',
    question: 'Where is he based?',
    answer: 'Lahore, Pakistan (Pakistan Standard Time, UTC+5). He works remotely.',
    keywords: ['where', 'based', 'location', 'live', 'lives', 'country', 'city', 'timezone', 'time', 'lahore', 'pakistan', 'remote'],
  },
  {
    id: 'contact',
    question: 'How can I contact him?',
    answer:
      'Email contact@raffaysajjad.com. He is also on GitHub (RaffaySajjad), LinkedIn (raffay-sajjad) and X (@raffaysajjad).',
    keywords: ['contact', 'email', 'reach', 'message', 'linkedin', 'github', 'twitter', 'social', 'touch', 'talk'],
  },
]
