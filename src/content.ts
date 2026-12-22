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
  /** Summary used in the home work rows instead of tagline when present. */
  homeSummary?: string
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
  /** Selected projects within a broader role. */
  projects?: { title: string; body: string }[]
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
  lede: "I'm a tech lead at Trafilea, a company that runs direct-to-consumer brands like Shapermint and Truekind. I look after the Business Support engineering group and a growing share of the company's AI tooling. Outside work I build Finly and Investolio under my own company, Tiercel.",
  affiliations: 'Technical Lead at Trafilea · Founder of Tiercel · Lahore, Pakistan',
  focus: [
    'How to tell whether an agent did the right thing, not just something plausible.',
    'What happens when an agent retries, half-finishes a job or works from stale data.',
    'Which model is worth paying for on which task, and where a person still has to check.',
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
  'Run the group day to day: code review and merges, releases, cloud access, and chasing blockers with other teams.',
  'Organise on-call for the busy periods, such as the Black Friday weekend rota, and take a shift myself.',
  'Storefront work across the brands: how prices appear on product pages and in the side cart, A/B test winners going live, and a structured-data release (product, review, breadcrumb and FAQ markup, server-rendered static pages, llms.txt).',
  'Store migrations onto a new commerce platform, including CMS-driven banners and transition assets.',
  "Took over the demand-planning and shortage-planning tool in a handover. I maintain it and I'm reviewing how it should scale.",
  'Work on an internal multi-agent workspace where a planner agent hands tasks to specialist agents that call business tools through MCP, plus an agent that triages A/B test feedback to shorten the time to approval.',
  'Before the lead role I worked on React and Next.js storefront performance and moved applications onto AWS EC2 with Docker.',
]

const TRAFILEA_PROBLEM =
  'Trafilea runs several direct-to-consumer brands on shared commerce systems. Business Support is the group that keeps a lot of that moving: storefront changes, moves between platforms, internal planning tools, and more and more AI tooling. Changes go out every week, and when something breaks it shows up in revenue the same day.'

export const PROJECTS: Project[] = [
  {
    slug: 'finly',
    name: 'Finly: Budget Expense Tracker',
    display: 'Finly',
    tagline: 'An expense tracker for iPhone and Android. Type, speak or photograph a purchase.',
    homeSummary:
      'Expense tracker for iPhone and Android. Type a purchase, say it or photograph the receipt; a model drafts the transaction and nothing is saved until you confirm it.',
    kind: 'product',
    period: '2025–now',
    role: 'Founder, Tiercel',
    status: { label: 'Live on iOS and Android', live: true },
    href: 'https://heyfinly.com',
    hrefLabel: 'heyfinly.com',
    platforms: 'iPhone, Android',
    problem: [
      "Most people give up on expense tracking because typing in every purchase is tedious, and plenty of them won't hand a bank login to an app. Finly tries to make entry take a few seconds: say it, photograph the receipt or import a statement, check the draft, save.",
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
      "Most people give up on expense tracking because typing in every purchase is tedious, and plenty of them won't hand a bank login to an app. Finly tries to make entry take a few seconds: say it, photograph the receipt or import a statement, check the draft, save.",
    contribution: [
      'Designed and built the app and its backend: React Native with Expo, a Node and Postgres API, and statement imports that run as background jobs on Redis and BullMQ.',
      'Ship app updates through a self-hosted over-the-air update server on Railway.',
      'Built the chat assistant, voice entry and receipt scanning, and the guardrails around them described below.',
    ],
    decisions: [
      {
        title: 'The model proposes, the server writes',
        body: "The assistant can add expenses or set budgets, but its write tools never touch the database. The server stores each intended change under a random token that expires in five minutes, and shows a preview built from its own data. Only the confirm tap runs it, and only once. In production a model once produced a confirmation card with a made-up token and no tool call at all, so the server now throws away any card it didn't create itself.",
      },
      {
        title: "Put today's date in the prompt",
        body: "Receipts often print a partial date, or none the model can read. Left alone, the model fills the gap from its training data and files this week's receipt in 2023. The server now works out today's date in code and tells the model to use the current year when one is missing.",
      },
      {
        title: 'Use the categories people already have',
        body: "The prompt includes the user's own categories, so the model picks names they already use. If it proposes a new one, the server creates it one at a time to avoid races between simultaneous requests.",
      },
    ],
    limits: [
      "The receipt scanner assumes the receipt is in the account's currency. A receipt in another currency isn't detected.",
      "I count scanner successes and failures, but there's no accuracy figure yet. An evaluation set is the next piece of work.",
      'If an exchange-rate lookup fails during a confirmed action, the code falls back to a 1:1 rate. It should block instead.',
    ],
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
        "An expense tracker for iPhone and Android. Type, speak or photograph a purchase. Most people give up on expense tracking because typing in every purchase is tedious, and plenty of them won't hand a bank login to an app. Finly tries to make entry take a few seconds: say it, photograph the receipt or import a statement, check the draft, save.",
    },
  },
  {
    slug: 'investolio',
    name: 'Investolio',
    display: 'Investolio',
    tagline: 'A portfolio and dividend tracker, in beta.',
    homeSummary:
      'Portfolio and dividend tracker, in beta. It runs on a market-data service I wrote on top of free, keyless sources, with a fallback behind every one of them.',
    kind: 'product',
    period: '2026–now',
    role: 'Built end to end',
    status: { label: 'In beta', live: false },
    href: INVESTOLIO_URL,
    hrefLabel: 'tiercel.io',
    platforms: 'Not published',
    problem: [
      "Dividend investors want to know what they'll be paid and when. Answering that takes prices, dividend history and exchange rates, and market-data APIs charge for all three.",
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
      "Dividend investors want to know what they'll be paid and when. Answering that takes prices, dividend history and exchange rates, and market-data APIs charge for all three.",
    contribution: [
      'Built the app and a small market-data service that collects prices, dividends and exchange rates from free sources, stores them in Postgres and serves them to the app.',
      'Wrote the dividend rating: a score from 0 to 100, computed from fundamentals and mapped to a grade from A to F.',
    ],
    decisions: [
      {
        title: 'A fallback behind every source',
        body: "Only the European Central Bank's exchange rates are official; every other source can change or block us without notice. So each kind of data has an ordered list of sources (daily history tries CNBC, then a yfinance sidecar, then Yahoo, then Nasdaq), and every request goes through one client with timeouts, a minimum gap per host and a ten-minute cool-down after a 429.",
      },
      {
        title: 'Work out stock splits from the prices',
        body: "The free sources don't publish a clean list of splits. CNBC does publish a split-adjusted series and an unadjusted one, and the ratio between them steps by exactly the split ratio on the day a split happens. The service looks for that step and snaps it to the nearest common ratio.",
      },
      {
        title: 'Alert on stale data, not on failures',
        body: 'When every job has a fallback, individual failures are routine. Freshness is what matters: quotes older than two hours during market hours, or prices and exchange rates older than four days, raise the alarm.',
      },
    ],
    limits: [
      'Free sources are fragile. Any of them can break or disappear without notice.',
      'The rating weights (safety 35, growth 25, stability 20, profitability 15, valuation 5) are my judgement, not an industry standard.',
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
        "A portfolio and dividend tracker, in beta. Dividend investors want to know what they'll be paid and when. Answering that takes prices, dividend history and exchange rates, and market-data APIs charge for all three.",
    },
  },
  {
    slug: 'reelife',
    name: 'Reelife',
    display: 'Reelife',
    tagline: 'A Shopify app built with Remix and the Shopify Billing API.',
    homeSummary: 'A Shopify app with a Remix frontend and subscriptions through the Shopify Billing API.',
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
    tagline: 'Tech lead for the Business Support engineering group.',
    homeSummary:
      'I lead the Business Support engineering group and much of our applied AI work: an agentic CRO system in production, the reliability of our multi-agent platform, and getting Shapermint ready for AI shopping agents. Plus the storefront, releases and on-call across several brands.',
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
    contribution: [
      ...TRAFILEA_CONTRIBUTION,
      'Set up a separate repository where designers and stakeholders build landing pages with AI tools, published on the storefront without touching the main codebase. The first winning funnel built this way went live in 2026.',
      'Lead incident fixes on the storefront, for example a promotion bug where conflicting tags meant main funnels stopped receiving a gift pack.',
      "Ran the pilot that moved the team's AI coding tools onto a model router, starting with open-weight models such as DeepSeek and GLM alongside the usual commercial ones.",
    ],
    projects: [
      {
        title: 'Letting AI shopping agents buy directly',
        body: "Retailers have started opening their stores to AI agents that shop on a customer's behalf. I was asked to lead Shapermint's work on this: finding the gaps between our storefront and what these agents need, and making the store something an agent can browse and buy from directly.",
      },
      {
        title: 'Agentic CRO in production',
        body: 'A set of agents that takes a conversion idea from feedback through to an approved, buildable test spec, with a person approving each step. I built and shipped the production version. Later runs got noticeably faster and stopped producing agent errors, and when an approved step is revised, the work built on the old version is flagged as out of date.',
      },
      {
        title: 'Keeping a multi-agent platform up',
        body: "The company's agent workspace has a planner that hands work to specialist agents, each with its own tools. Most failures were in the plumbing rather than the models: a tool connection that returned 404 and took down every planner turn, or agents loaded with more tools than a model provider accepts. I fixed the planner failure and work on the limits and monitoring that catch these early.",
      },
      {
        title: 'Why some agent sessions cost too much',
        body: "Some long sessions were far more expensive than they should have been. Each new user message was being appended to the system prompt, so the provider's prompt cache could never be reused. The fix is to keep the system prompt stable and add new messages to the conversation instead, so the cache can be reused.",
      },
      {
        title: 'Apps and attribution for a creator programme',
        body: "iOS and Android apps for the company's creator programme, a leaderboard, configurable reports for admins, and attributing static image ads to the creator who made them.",
      },
      {
        title: "Forecasting colours that don't exist yet",
        body: "In the demand-planning tool, the colour and size mix was forecasting sales for colours that hadn't launched. New colours now have an effective-from month, so the mix only forecasts what is actually on sale.",
      },
    ],
    decisions: [
      {
        title: 'One routing layer for AI models',
        body: "The team's coding tools (Cursor, Claude Code, Codex) and our own services reach models through OpenRouter rather than separate vendor contracts. We choose the model and which providers may run it, new models can be enabled on request, and spend sits in one place. It also gets us out of a single-vendor enterprise contract.",
      },
      {
        title: 'Agents should say what failed',
        body: "When an agent can't finish a step, a vague answer is worse than an error. We now ask agents to report exactly which call failed and what they tried. While doing this I found a tool integration that broke the planner whenever it failed, and fixed it so one bad tool no longer takes the whole run down.",
      },
      {
        title: 'Find the traffic before scaling the database',
        body: 'A reviews endpoint was slowing Postgres for seconds at a time. Our storefront only ever asks for five reviews a page; the slow requests asked for a hundred, hundreds of pages deep. They were scrapers, not customers, which made it a rate-limiting problem at the edge rather than a database one.',
      },
    ],
    limits: [
      "Internal systems, data and results stay private. What's here is the kind of work and the decisions, described in general terms.",
    ],
    evidence: [],
    theme: { bg: '#14130F', ink: '#F4F1EA', mute: '#A9A598', rule: '#3A3830' },
    devices: [],
    notes: [],
    seo: {
      title: 'Trafilea: technical lead in Business Support',
      description:
        'Trafilea runs several direct-to-consumer brands on shared commerce systems. Business Support is the group that keeps a lot of that moving: storefront changes, moves between platforms, internal planning tools, and more and more AI tooling. Changes go out every week, and when something breaks it shows up in revenue the same day.',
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
      'Finly: An expense tracker for iPhone and Android. Type, speak or photograph a purchase. Investolio: A portfolio and dividend tracker, in beta. Reelife: A Shopify app built with Remix and the Shopify Billing API. He also leads engineering at Trafilea, and worked at Planto and Netsol.',
    keywords: ['shipped', 'built', 'ship', 'products', 'product', 'apps', 'made', 'finly', 'investolio', 'reelife', 'portfolio', 'projects', 'work'],
  },
  {
    id: 'ai',
    question: 'What’s his experience with AI in production?',
    answer:
      "Finly's assistant can add expenses and change budgets, but the model never writes anything itself. The server holds each change behind a five-minute token until you tap confirm. Type, speak or photograph a purchase. He writes about it on the Tiercel journal, including receipt scanning in production and assistants that confirm before they write.",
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
      'Trafilea (July 2022 to present, Lahore, remote): Tech lead for the Business Support engineering group. Planto Ltd. in Hong Kong SAR (April to October 2022) as Senior Frontend Engineer. Netsol Technologies in Lahore (January 2021 to April 2022) as Senior Software Engineer. Power Information Technology Company in Lahore (April 2019 to December 2020) as a Software Engineer. Since 2026 he is also the founder of Tiercel.',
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
