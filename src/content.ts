/**
 * All site content lives here. The components only render it, and
 * src/knowledge.ts derives the JSON that the /api/ask function is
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
  email: string
  url: string
  photo: string
}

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
  /** The live product. Left out once it is retired. */
  href?: string
  hrefLabel?: string
  platforms: string
  /** The problem it addresses. */
  problem: string[]
  /** What was built, as architecture bullets. */
  built: string[]
  stack: string[]
  /** Case-study status line. Mirrors status.label. */
  caseStatus?: string
  /** Short case-study problem statement. */
  problemStatement?: string
  /** What changed for the business, shown first on the case study. */
  impact?: string[]
  /** What Raffay personally did. */
  contribution?: string[]
  /** Concrete architecture or product decisions and their trade-offs. */
  decisions?: { title: string; body: string }[]
  /** Selected projects within a broader role. */
  projects?: { title: string; body: string }[]
  /** Smaller pieces of work, shown after the lead projects. */
  otherWork?: { title: string; body: string }[]
  /** Unresolved questions or limitations. */
  limits?: string[]
  /** Publicly accessible sources for this case study. */
  evidence?: { label: string; href: string }[]
  /** Which real recordings play on which frame. */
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
  /** Roles held at the same company, newest first. */
  steps?: { role: string; period: string }[]
  impact: string
  stack: string[]
  projectSlug?: ProjectSlug
}

export type Credential = {
  label: string
  detail: string
  year: string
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
}

const INVESTOLIO_URL = 'https://tiercel.io/products/investolio'

export const SITE = {
  url: 'https://raffaysajjad.com',
  /** Where the field notes live. */
  notesBase: 'https://tiercel.io/notes',
  /** Sitemap <lastmod>. Bump when the content changes. */
  lastmod: '2026-12-28',
}

export const PROFILE: Profile = {
  name: 'Raffay Sajjad',
  role: 'Applied AI Engineer & Technical Lead',
  headline: 'Applied AI Engineer & Technical Lead',
  location: 'Lahore, Pakistan',
  lede: "I lead AI initiatives at Trafilea, a company that runs direct-to-consumer brands like Shapermint and Truekind. I take agents and AI tools from pilot to everyday use, and I lead and mentor the Business Support engineering group. Outside work I build Finly and Investolio under my own company, Tiercel.",
  affiliations: 'Applied AI Engineer & Technical Lead at Trafilea · Founder of Tiercel · Lahore, Pakistan',
  focus: [
    'How to check whether an agent did the right thing or only produced something that looks plausible.',
    'What happens when an agent retries, half-finishes a job or works from stale data.',
    'Which model is worth paying for on which task, and where a person still has to check.',
  ],
  email: 'contact@raffaysajjad.com',
  url: SITE.url,
  photo: '/founder.webp',
}

const TRAFILEA_CONTRIBUTION = [
  'I run the Business Support group: code review, releases, cloud access, and clearing blockers with other teams.',
  'I lead storefront work across the brands, from pricing and cart changes to putting A/B test winners live. That includes structured data and llms.txt, so search engines and AI crawlers can read the stores, and accessibility compliance across the brands.',
  'I work on our internal multi-agent workspace, where a planner agent hands tasks to specialists that use business tools through MCP, and on an agent that triages A/B test feedback to shorten the time to approval.',
  'I lead incident response on the storefront and organise on-call for peak periods. Black Friday weekend 2026 had round-the-clock cover, and I took a shift myself.',
  'I handle store migrations onto a new commerce platform.',
  'I own the demand-planning and shortage-planning tool, which my team is now extending.',
  'I joined in 2022 as a Senior Software Engineer, working on React and Next.js storefront performance and moving applications onto AWS. I was promoted to Technical Lead in February 2025.',
]

const REELIFE_PROBLEM =
  'Small businesses and creators put their effort into Instagram, but none of that video reaches the people browsing their website. Reelife connected the two, so they could build custom reels and show them on their own site.'

const TRAFILEA_PROBLEM =
  'Trafilea runs several direct-to-consumer brands on shared commerce systems. Business Support is the group that keeps much of that moving, handling storefront changes, moves between platforms, internal planning tools and a growing amount of AI tooling. Changes go out every week, and when something breaks it shows up in revenue the same day.'

export const PROJECTS: Project[] = [
  {
    slug: 'finly',
    name: 'Finly: Budget Expense Tracker',
    display: 'Finly',
    tagline: 'An expense tracker for iPhone and Android where you can type, speak or photograph a purchase.',
    homeSummary:
      'Expense tracker for iPhone and Android where you can type a purchase, say it or photograph the receipt. A model drafts the transaction and nothing is saved until you confirm it.',
    kind: 'product',
    period: '2025–now',
    role: 'Founder, Tiercel',
    status: { label: 'Live on iOS and Android', live: true },
    href: 'https://heyfinly.com',
    hrefLabel: 'heyfinly.com',
    platforms: 'iPhone, Android',
    problem: [
      "Most people give up on expense tracking because typing in every purchase is tedious, and plenty of them won't give a bank login to an app. Finly tries to make entry take a few seconds, so you say it, photograph the receipt or import a statement, then check the draft and save.",
    ],
    built: [
      'Voice entry, receipt scanning and PDF or CSV statement import each turn raw input into draft transactions.',
      'Receipt scanning is one vision-model call that returns a JSON array of drafts, matched to the user’s own categories. Nothing is saved until the user confirms.',
      'A tool-calling assistant confirms before it writes. The model proposes, and the server holds the action behind a short-lived token until the user taps confirm.',
      'The app is built with React Native and Expo for iPhone and Android, and talks to a Node and Express API on Postgres with Prisma.',
      'Statement imports run as background jobs on Redis and BullMQ, so a big PDF never blocks the app.',
      'The API calls OpenAI and Anthropic models, with Whisper for voice.',
      'A self-hosted over-the-air update server on Railway lets fixes reach users without a store review.',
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
    caseStatus: 'Live on iOS and Android',
    problemStatement:
      "Most people give up on expense tracking because typing in every purchase is tedious, and plenty of them won't give a bank login to an app. Finly tries to make entry take a few seconds, so you say it, photograph the receipt or import a statement, then check the draft and save.",
    contribution: [
      'I designed and built the app and its backend. Statement imports run in the background, so a large PDF never blocks the app.',
      'I run my own update server, so fixes reach users without waiting for a store review.',
      'I built the chat assistant, voice entry and receipt scanning, along with the guardrails around them described below.',
    ],
    decisions: [
      {
        title: 'The model proposes and the server writes',
        body: "The assistant can add expenses or set budgets, but its write tools never touch the database. The server stores each intended change under a random token that expires in five minutes, and shows a preview built from its own data. Only the confirm tap runs it, and only once. In production a model once produced a confirmation card with a made-up token and no tool call at all, so the server now throws away any card it didn't create itself.",
      },
      {
        title: "Put today's date in the prompt",
        body: "Receipts often print a partial date, or none the model can read, and left alone the model fills the gap from its training data and files this week's receipt in 2023. The server now works out today's date in code and tells the model to use the current year when one is missing.",
      },
      {
        title: 'Use the categories people already have',
        body: "The prompt includes the user's own categories, so the model picks names they already use. If it proposes a new one, the server creates it one at a time to avoid races between simultaneous requests.",
      },
    ],
    limits: [
      "The receipt scanner assumes the receipt is in the account's currency, so a receipt in another currency isn't detected.",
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
    tagline: 'A portfolio and dividend tracker.',
    homeSummary:
      "A portfolio and dividend tracker that shows what you'll be paid and when. It runs on a market-data service I built from free sources, so there are no data fees.",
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
      'An Interactive Brokers sync brings in a portfolio without retyping each position.',
      'The app is offline-first, reading from an on-device cache so it opens with no connection and syncs in the background.',
      'A market-data service of its own runs with no API keys and pulls prices, dividends and FX from free public sources, each with an ordered fallback, stored in Postgres.',
      'Dividends are merged from two sources, with a tolerance so a one-day ex-date disagreement is not counted twice.',
      'The app has a dividend calendar, income forecasts and a per-holding dividend rating.',
      'The app uses one Expo and React Native codebase.',
    ],
    stack: ['React Native', 'Expo', 'TypeScript', 'Node', 'Postgres'],
    caseStatus: 'In beta',
    problemStatement:
      "Dividend investors want to know what they'll be paid and when. Answering that takes prices, dividend history and exchange rates, and market-data APIs charge for all three.",
    contribution: [
      'I built the app and a small market-data service that collects prices, dividends and exchange rates from free sources, stores them in Postgres and serves them to the app.',
      'I wrote the dividend rating, a score from 0 to 100 computed from fundamentals and mapped to a grade from A to F.',
    ],
    decisions: [
      {
        title: 'A fallback behind every source',
        body: "Only the European Central Bank's exchange rates are official, and every other source can change or block us without notice. Each kind of data has an ordered list of sources, so when one fails the next takes over. Requests are spaced out, and a source that starts refusing them is left alone for a while.",
      },
      {
        title: 'Work out stock splits from the prices',
        body: "The free sources don't publish a clean list of splits. CNBC does publish a split-adjusted series and an unadjusted one, and the ratio between them steps by exactly the split ratio on the day a split happens. The service looks for that step and snaps it to the nearest common ratio.",
      },
      {
        title: 'Alert when data goes stale',
        body: 'When every job has a fallback, individual failures are routine, and the thing to watch is freshness. Quotes older than two hours during market hours, or prices and exchange rates older than four days, raise the alarm.',
      },
    ],
    limits: [
      'Free sources are fragile and any of them can break or disappear without notice.',
      'The weights behind the dividend rating are my own judgement.',
    ],
    evidence: [
      {
        label: 'A market-data service with no API keys',
        href: 'https://tiercel.io/notes/a-market-data-service-with-no-api-keys',
      },
      { label: 'tiercel.io/products/investolio', href: 'https://tiercel.io/products/investolio' },
    ],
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
    tagline: "A Shopify app that put a store's Instagram reels on its own website.",
    homeSummary:
      "A Shopify app that let businesses and creators connect Instagram and show custom reels on their own websites. I built it end to end, ran it with real merchants for nearly three years, then retired it.",

    kind: 'product',
    period: 'Jun 2023–Mar 2026',
    role: 'Developer',
    status: { label: 'Retired', live: false },
    caseStatus: 'Retired',
    platforms: 'Shopify',
    problem: [REELIFE_PROBLEM],
    problemStatement: REELIFE_PROBLEM,
    impact: [
      'I found the first merchants through the Shopify App Store, answered support myself, and shipped updates against what they asked for rather than what I wanted to build.',
      'Nearly three years of running it taught me the full loop: launch, watch how people actually use it, iterate on that, and know when a product has stopped earning its keep.',
    ],
    built: [
      'The frontend uses Remix.',
      'Nest.js microservices behind it are packaged with Docker and deployed on Kubernetes.',
      'The app was hosted on AWS.',
      'Subscriptions went through the Shopify Billing API.',
    ],
    stack: ['Remix', 'Nest.js', 'AWS', 'Docker', 'Kubernetes', 'Shopify Billing API'],
    contribution: [
      'I built the Remix frontend and handled subscriptions through the Shopify Billing API.',
      'I built the Nest.js microservices behind it, packaged with Docker and run on Kubernetes on AWS.',
      'I built the dashboard where merchants tracked sales and customer engagement.',
    ],
    devices: [],
    notes: [],
    seo: {
      title: 'Reelife: Instagram reels for Shopify stores',
      description:
        'A Shopify app that let businesses and creators show custom Instagram reels on their own websites. Built end to end by Raffay Sajjad, run with real merchants for nearly three years, then retired.',
    },
  },
  {
    slug: 'trafilea',
    name: 'Trafilea',
    display: 'Trafilea',
    tagline: 'A company that runs direct-to-consumer brands like Shapermint and Truekind.',
    homeSummary:
      "I lead AI initiatives and the Business Support engineering group. I led the evaluation and rollout of the AI models our engineers code with, which cut costs to a fraction of what they were. I also put agents into production that turn a conversion idea into an approved test plan in 38% less time, and gave designers and marketers a way to ship their own work. Alongside that I lead storefront work, releases and on-call across several brands.",
    kind: 'employer',
    period: 'Jul 2022–now',
    role: 'Applied AI Engineer & Technical Lead, Business Support',
    status: { label: 'Applied AI Engineer & Technical Lead', live: true },
    href: 'https://trafilea.com',
    hrefLabel: 'trafilea.com',
    platforms: 'Web, remote from Lahore, Pakistan',
    problem: [TRAFILEA_PROBLEM],
    built: TRAFILEA_CONTRIBUTION,
    stack: [
      'Multi-agent orchestration',
      'MCP',
      'Browser agents',
      'Agent evaluation',
      'Prompt caching',
      'Open-weight models',
      'TypeScript',
      'React',
      'Next.js',
      'React Native',
      'GraphQL',
      'REST',
      'Postgres',
      'AWS EC2',
      'Docker',
    ],
    problemStatement: TRAFILEA_PROBLEM,
    impact: [
      "Led the evaluation and rollout of AI coding models across the company. I tested models against our real usage and matched each kind of work to the right one, which cut costs to a fraction of what they were.",
      'Cut the time to turn a conversion idea into an approved test plan by 38%, with agents running in production.',
      'Gave designers and marketers a way to ship landing pages without waiting for an engineer. The workflow produced 61 pages and variants in its first three months.',
    ],
    contribution: TRAFILEA_CONTRIBUTION,
    projects: [
      {
        title: 'Choosing the right models for AI coding',
        body: "Our engineers used frontier models for everything, including routine code. I compared the alternatives against our real usage, from running models on our own machines to hosted open-weight ones. Most of what we sent was already cached, so the price that mattered was the one for cached tokens, which is easy to miss when comparing models.\n\nI ran a pilot with the other tech leads, using US providers that keep no data and a spending limit for the whole organisation. The company then adopted it. Everyday work now goes to open-weight models such as DeepSeek, and frontier models are kept for the problems that need them. We can change model or vendor without changing tools, and I coach engineers on which model suits which task.",
      },
      {
        title: 'An orchestrator for coding agents',
        body: "Planning and review need the strongest model. Most of the coding in between doesn't. For my own work I built an orchestrator where a strong model acts as the architect. It plans the change, briefs smaller models that write the code in parallel, and reviews what comes back.\n\nSmaller models are often confident when they're wrong, so nothing is merged on an agent's word. The architect reads every change and reruns the build and tests. After two failed corrections it rewrites the task or takes it over.",
      },
      {
        title: 'Agents that plan conversion tests',
        body: "A set of agents takes a conversion idea from first feedback to a test spec a developer can build. I built and shipped the production version. A person approves every step, and if someone revises an earlier step, the work built on it is marked out of date. I also built the agent that opens the live product page and cart in a real browser, so a plan starts from what shoppers see.\n\nWhen we reran two earlier ideas in December 2026, the process took about 40 minutes instead of 65, with no agent errors.",
      },
      {
        title: 'Leading engineers, and helping non-engineers ship',
        body: "I lead and mentor engineers through the move to AI-assisted work, with one-to-ones, hands-on setup and code review. My rule is that nobody submits code they can't explain. When engineers are ready, I hand them whole projects to own. I also designed their growth plans and run their performance reviews, and engineers I've mentored have moved into senior roles.\n\nDesigners and marketers used to wait for an engineer to build a landing page. I set up a separate repository where they build pages with AI tools and publish them without touching the main codebase. It has already produced a winning funnel.\n\nI also run the AI tool our marketing team uses to make and translate video ads. A marketing colleague who isn't an engineer adds features to it with a coding agent, within rules I wrote: the agent explains every conflict in plain language and stops before anything risky. I review and release the work.",
      },
      {
        title: 'A platform for creators',
        body: "I own the platform the company uses to work with creators: iOS and Android apps, an API and an admin site. Creators see a leaderboard and trending videos they can learn from. The company gets its own reports, and can trace an ad back to the creator who made it.\n\nI built the first version and took it to production, then brought in two engineers who now build it with me.",
      },
    ],
    otherWork: [
      {
        title: 'Testing AI coding tools before adopting them',
        body: "Six add-ons promised to make coding agents better. For the ones that change how an agent writes code, I replayed real bugs from our own repositories with and without the tool, and scored the result with the test from the original fix. None helped consistently, and one did worse at three times the cost. I recommended improving the instructions in our own repositories instead.",
      },
      {
        title: 'Why long agent sessions cost so much',
        body: "Each new message was being added to the system prompt, so the provider's prompt cache was never reused and we paid full price every time. Keeping the system prompt fixed and adding messages to the conversation lets the cache be reused.",
      },
      {
        title: 'When one broken tool stops every agent',
        body: "A planner agent hands work to specialists, and one dead tool connection took down every request. I fixed it so one bad tool no longer takes the whole run down. Agents now report exactly which call failed, because a vague answer is worse than an error.",
      },
      {
        title: "A slow database that didn't need scaling",
        body: 'A reviews endpoint was slowing Postgres for seconds at a time. Before adding capacity I looked at who was asking, and it was scrapers. The fix belonged at the edge, as rate limiting.',
      },
      {
        title: 'Planning numbers people can trust',
        body: "Planners filter products by a marketing label, and I found that many products carried conflicting ones because a data job kept overwriting them. Planners can now correct the labels themselves. The forecast also no longer predicts sales for colours that haven't launched.",
      },
    ],
    evidence: [
      { label: 'One stale line in the planner config took down every request', href: '/writing/a-rollout-step-nobody-ran' },
      { label: 'Making an agent look at a web page', href: '/writing/making-an-agent-look-at-a-web-page' },
      { label: 'What a shopping agent needs from your store', href: '/writing/what-a-shopping-agent-needs-from-your-store' },
    ],
    devices: [],
    notes: [],
    seo: {
      title: 'Trafilea: leading AI initiatives and engineering',
      description:
        "How Raffay Sajjad leads AI initiatives at Trafilea: agents in production, choosing the AI models the company codes with, and mentoring engineers, alongside storefronts for several direct-to-consumer brands.",
    },
  },
]

export const TIMELINE: TimelineEntry[] = [
  {
    org: 'Trafilea',
    orgHref: 'https://trafilea.com',
    role: 'Applied AI Engineer & Technical Lead, Business Support',
    place: 'Remote from Lahore, Pakistan',
    period: 'Jul 2022–now',
    from: '2022-07',
    to: null,
    steps: [
      { role: 'Technical Lead', period: 'Feb 2025–now' },
      { role: 'Senior Software Engineer', period: 'Jul 2022–Feb 2025' },
    ],
    impact:
      "I joined to work on storefront performance and was promoted to Technical Lead after two and a half years. I now set technical direction, run production for several brands, and look after the engineers' growth, reviews and promotions. I also lead AI initiatives, taking agents and AI tools from pilot to everyday use.",
    stack: ['React', 'Next.js', 'GraphQL', 'AWS', 'Docker'],
    projectSlug: 'trafilea',
  },
  {
    org: 'Tiercel',
    orgHref: 'https://tiercel.io',
    role: 'Founder',
    place: 'Lahore, Pakistan',
    period: '2026–now',
    from: '2026',
    to: null,
    impact:
      'An independent software company where I build and run my own products, including Finly and Investolio.',
    stack: ['React Native', 'Expo', 'Node', 'Postgres', 'LLM APIs'],
  },
  {
    org: 'Reelife',
    role: 'Developer',
    place: 'Shopify app',
    period: 'Jun 2023–Mar 2026',
    from: '2023-06',
    to: '2026-03',
    impact: 'Built a Shopify app that put Instagram reels on business websites. I ran it with real merchants from launch to retirement, shipping updates against what they asked for.',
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
      'Worked on a financial management app in React and React Native. I moved an ageing codebase to hooks, fixed a scrolling lag so the app held 60 frames a second, and set up end-to-end tests that caught bugs before release.',
    stack: ['React', 'React Native'],
  },
  {
    org: 'Netsol Technologies',
    role: 'Associate Software Engineer',
    place: 'Lahore, Pakistan',
    period: 'Jan 2021–Apr 2022',
    from: '2021-01',
    to: '2022-04',
    impact: 'Worked on finance and leasing software. I built financial dashboards, live updates for leasing workflows, and a form builder that shortened the time to deliver new features. I also worked with client IT teams to agree what to build.',
    stack: ['React', 'Next.js'],
  },
]

export const CREDENTIALS: Credential[] = [
  {
    label: 'MS Computer Science',
    detail: 'LUMS - Lahore University of Management Sciences',
    year: '2020 - 2022',
  },
  {
    label: 'BS Computer Engineering',
    detail: 'FAST-NUCES, Bronze Medal',
    year: '2016 - 2020',
  },
]

export type SkillGroup = { label: string; items: string[] }

export const SKILLS: SkillGroup[] = [
  {
    label: 'AI in production',
    items: [
      'Multi-agent orchestration',
      'MCP',
      'Agent evaluation',
      'Prompt caching',
      'OpenAI and Anthropic tool calling',
      'Vision extraction',
      'Whisper',
    ],
  },
  {
    label: 'Product',
    items: ['React', 'Next.js', 'Remix', 'React Native', 'Expo', 'TypeScript'],
  },
  {
    label: 'Server and infra',
    items: ['Node', 'Nest', 'Express', 'GraphQL', 'AWS', 'Docker', 'Kubernetes', 'CI/CD'],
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
      ' is a dividend and portfolio tracker now in beta, and I build my own products at ',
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
      ' is my AI expense tracker for iPhone and Android.',
    ],
  },
  {
    date: 'Oct 2026',
    iso: '2026-10',
    tag: 'writing',
    body: [
      'I write about receipt scanning, assistants that confirm before they write, and market data without API keys on ',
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
    title: 'Decision models vs chat models in a real workflow',
    slug: 'decision-models-vs-chat-models-in-workflows',
    date: '2026-09-18',
    publisher: 'Tiercel',
    href: 'https://tiercel.io/notes/decision-models-vs-chat-models-in-workflows',
    kind: 'technical-note',
  },
  {
    title: 'Local models when data cannot leave',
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

/**
 * Common questions and answers for the /api/ask knowledge file. They are
 * written from the content above and nothing else.
 */
export const QA_LIST: QA[] = [
  {
    id: 'shipped',
    question: 'What has Raffay shipped?',
    answer:
      'Finly: An expense tracker for iPhone and Android. Type, speak or photograph a purchase. Investolio: A portfolio and dividend tracker, in beta. Reelife: A Shopify app that put Instagram reels on business websites. He built it end to end, ran it with real merchants for nearly three years, then retired it. He also leads engineering at Trafilea, and worked at Planto and Netsol.',
  },
  {
    id: 'ai',
    question: 'What’s his experience with AI in production?',
    answer:
      "At Trafilea he leads AI initiatives: the evaluation and rollout of AI coding models that cut costs to a fraction of what they were, agents that turn a conversion idea into an approved test plan in 38% less time, an orchestrator that plans and reviews the work of smaller coding models, and an AI video tool used by marketing. In his own products, Finly's assistant can add expenses and change budgets, but the model never writes anything itself. The server holds each change behind a five-minute token until you tap confirm. Type, speak or photograph a purchase. He writes about it on the Tiercel journal, including receipt scanning in production and assistants that confirm before they write.",
  },
  {
    id: 'tiercel',
    question: 'What is Tiercel?',
    answer:
      'Tiercel (2026) is an independent software company where he builds and runs his own products, including Finly and Investolio. The way to get in touch is contact@raffaysajjad.com.',
  },
  {
    id: 'stack',
    question: 'What stack does he use?',
    answer:
      'On the front end: React, Next.js, Remix, React Native with Expo, and TypeScript. On the back end: Node, Nest and Express, GraphQL, Postgres with Prisma, and Redis with BullMQ. For infrastructure: AWS, Docker, Kubernetes, CI/CD and Railway. For AI: multi-agent orchestration, MCP, browser agents, agent evaluation, prompt caching, open-weight models, OpenAI and Anthropic tool calling, vision extraction and Whisper. He also builds with Cursor, Claude Code and Codex.',
  },
  {
    id: 'experience',
    question: 'Where has he worked?',
    answer:
      'Trafilea (July 2022 to present, Lahore, remote): Applied AI Engineer and Technical Lead, leading the Business Support engineering group. Planto Ltd. in Hong Kong SAR (April to October 2022) as Senior Frontend Engineer. Netsol Technologies in Lahore (January 2021 to April 2022) as Associate Software Engineer. Since 2026 he is also the founder of Tiercel.',
  },
  {
    id: 'education',
    question: 'Where did he study?',
    answer:
      'An MS in Computer Science from LUMS (2022), and a BS in Computer Engineering from FAST-NUCES (2020) with a Bronze Medal.',
  },
  {
    id: 'where',
    question: 'Where is he based?',
    answer: 'Lahore, Pakistan (Pakistan Standard Time, UTC+5). He works remotely.',
  },
  {
    id: 'contact',
    question: 'How can I contact him?',
    answer:
      'Email contact@raffaysajjad.com. He is also on GitHub (RaffaySajjad), LinkedIn (raffay-sajjad) and X (@raffaysajjad).',
  },
]
