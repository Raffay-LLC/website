/**
 * Google Analytics 4. Page views, scroll depth and outbound clicks come from
 * GA's enhanced measurement; the events below add what it cannot see.
 *
 *   contact_click    method: email | copy        placement
 *   social_click     item: GitHub, LinkedIn, …   placement
 *   case_study_open  item: project slug          placement
 *   article_open     item: slug or URL           placement
 *   section_view     section
 *   article_read     item: slug (reached the end after 30 seconds or more)
 *   jump_open, jump_select   item
 *   theme_change     item: light | dark
 *
 * Never pass an email address or typed text to `track`.
 */
import { LINKS } from '../content'

const ID = 'G-YCHL9HQYG5'
const HOST = 'raffaysajjad.com'
const CHOICE_KEY = 'analytics'
const READ_MS = 30_000

// Analytics cookies need consent in the EEA, the UK and Switzerland. Visitors
// there see a banner, and storage stays off unless they accept.
const CONSENT_REGIONS = (
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'
).split(' ')

type Params = Record<string, string>
type AnalyticsWindow = Window & { dataLayer?: unknown[] }

let enabled = false

// gtag.js only reads real `arguments` objects from the data layer, not arrays.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]) {
  const w = window as AnalyticsWindow
  // eslint-disable-next-line prefer-rest-params
  ;(w.dataLayer ??= []).push(arguments)
}

export function track(name: string, params: Params = {}) {
  if (enabled) gtag('event', name, params)
}

type Choice = 'on' | 'off'

/** The visitor's saved choice. ?analytics=off (or =on) on any page sets it too. */
export function readChoice(): Choice | null {
  try {
    const asked = new URLSearchParams(window.location.search).get('analytics')
    if (asked === 'on' || asked === 'off') localStorage.setItem(CHOICE_KEY, asked)
    const saved = localStorage.getItem(CHOICE_KEY)
    return saved === 'on' || saved === 'off' ? saved : null
  } catch {
    return null
  }
}

export function saveChoice(choice: Choice) {
  try {
    localStorage.setItem(CHOICE_KEY, choice)
  } catch {
    /* storage unavailable: the choice lasts for this page */
  }
  gtag('consent', 'update', { analytics_storage: choice === 'on' ? 'granted' : 'denied' })
  enabled = choice === 'on'
  ;(window as unknown as Record<string, boolean>)[`ga-disable-${ID}`] = !enabled
  if (enabled) return
  for (const name of document.cookie.split('; ').map((c) => c.split('=')[0])) {
    if (name.startsWith('_ga')) document.cookie = `${name}=; Max-Age=0; path=/; domain=.${HOST}`
  }
}

function privacySignal() {
  return !!(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl
}

/** True where the law asks for consent first. If the lookup fails, storage simply stays off there. */
export async function needsConsent(): Promise<boolean> {
  if (window.location.hostname !== HOST || privacySignal()) return false
  try {
    const response = await fetch('/api/region')
    const { country } = (await response.json()) as { country?: string }
    return !!country && CONSENT_REGIONS.includes(country)
  } catch {
    return false
  }
}

/** Where on the page an element sits: header, footer, or its section's heading id. */
function placementOf(el: Element) {
  if (el.closest('header.bar')) return 'header'
  if (el.closest('footer.foot')) return 'footer'
  return el.closest('section')?.getAttribute('aria-labelledby')?.replace(/-h$/, '') ?? 'page'
}

function trackLink(link: HTMLAnchorElement, placement: string) {
  const social = LINKS.find((l) => l.href === link.getAttribute('href'))
  const [, work] = /^\/work\/([a-z-]+)$/.exec(link.pathname) ?? []
  const [, article] = /^\/writing\/([a-z0-9-]+)$/.exec(link.pathname) ?? []
  const internal = link.origin === window.location.origin
  if (link.protocol === 'mailto:') track('contact_click', { method: 'email', placement })
  else if (social) track('social_click', { item: social.label, placement })
  else if (internal && link.pathname === window.location.pathname) return
  else if (internal && work) track('case_study_open', { item: work, placement })
  else if (internal && article) track('article_open', { item: article, placement })
  else if (link.closest('.wr-item')) track('article_open', { item: link.href, placement })
}

function onClick(event: MouseEvent) {
  const target = event.target as Element
  const link = target.closest('a')
  if (link) return trackLink(link, placementOf(link))
  if (target.closest('button')) return
  // Rows open their link from anywhere in their area (see LinkRow).
  const row = target.closest('.row')?.querySelector('a')
  if (row && !window.getSelection()?.toString()) trackLink(row, placementOf(row))
}

function watchSections() {
  const seen = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue
      seen.unobserve(target)
      track('section_view', { section: placementOf(target) })
    }
  })
  document.querySelectorAll('main section[aria-labelledby] > :is(h1, h2)').forEach((h) => seen.observe(h))
}

function watchReading(slug: string) {
  const end = document.querySelector('.wr-body > :last-child')
  if (!end) return
  const started = Date.now()
  let timer = 0
  const io = new IntersectionObserver(([entry]) => {
    window.clearTimeout(timer)
    if (!entry.isIntersecting) return
    timer = window.setTimeout(
      () => {
        io.disconnect()
        track('article_read', { item: slug })
      },
      Math.max(0, READ_MS - (Date.now() - started)),
    )
  })
  io.observe(end)
}

export function startAnalytics(route: string) {
  // Only the live site reports: not local builds or deploy previews.
  const choice = readChoice()
  if (window.location.hostname !== HOST || choice === 'off') return
  enabled = true

  const denied = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }
  const allowed = choice === 'on' || !privacySignal()
  gtag('consent', 'default', { ...denied, analytics_storage: allowed ? 'granted' : 'denied' })
  if (choice !== 'on') {
    gtag('consent', 'default', { ...denied, analytics_storage: 'denied', region: CONSENT_REGIONS })
  }
  gtag('js', new Date())
  gtag('config', ID, { allow_google_signals: false })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`
  document.head.append(script)

  document.addEventListener('click', onClick, { capture: true })
  watchSections()
  if (route.startsWith('/writing/')) watchReading(route.slice('/writing/'.length))
}
