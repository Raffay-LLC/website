// Post-build validation. Runs after `yarn build` (see `yarn test`) and checks
// the built dist/ directory and the generated Ask knowledge file against the
// rules a public, SEO-indexed personal site has to keep:
//   - routes derived from dist HTML match sitemap.xml exactly;
//   - every route has one <h1>, a unique non-empty <title> and meta
//     description, a canonical equal to its sitemap URL, complete Open Graph
//     tags, parseable JSON-LD, no noindex and lang="en";
//   - feed.xml, the RSS alternate link, _redirects, 404.html and robots.txt
//     are complete;
//   - no retired claims, draft slugs, source maps or API key markers leak
//     into dist/ or netlify/functions/knowledge.json.
// Set VALIDATE_DIST=path to validate a copy of dist/ (used to prove the test
// can fail without touching the real build).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const distRoot = path.resolve(process.cwd(), process.env.VALIDATE_DIST || 'dist')
const SITE = 'https://raffaysajjad.com'
const LEAK_RE =
  /example-draft-template|Example draft \(template\)|FACT-CHECK|Montevideo|Staff (Frontend|product)|team of four|\+15%|−10%|Cum Laude|engagement shapes/i

const failures = []
const summaries = []

function fail(message) {
  failures.push(message)
}

function check(name, fn) {
  const before = failures.length
  try {
    const line = fn()
    if (failures.length === before && line) summaries.push(line)
  } catch (err) {
    failures.push(`${name}: ${err instanceof Error ? err.message : String(err)}`)
  }
}

function listFiles(dir, prefix = '') {
  const out = []
  const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
  for (const entry of entries) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) out.push(...listFiles(path.join(dir, entry.name), rel))
    else if (entry.isFile()) out.push(rel)
  }
  return out
}

function isDir(target) {
  return existsSync(target) && statSync(target).isDirectory()
}

function attr(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i')
  const m = re.exec(tag)
  return m ? (m[1] ?? m[2]) : null
}

function tags(html, tagName) {
  return html.match(new RegExp(`<${tagName}\\b[^>]*>`, 'gi')) || []
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

if (!isDir(distRoot)) {
  console.error(`validate: dist directory not found: ${distRoot}`)
  process.exit(1)
}

const full = (rel) => path.join(distRoot, rel)
const allFiles = listFiles(distRoot)

// ---------------------------------------------------------------------------
// Routes, derived from the built HTML files.
// ---------------------------------------------------------------------------

const routes = []
if (existsSync(full('index.html'))) routes.push('/')
if (isDir(full('work'))) {
  for (const name of readdirSync(full('work')).sort()) {
    if (name.endsWith('.html')) routes.push(`/work/${name.slice(0, -'.html'.length)}`)
  }
}
if (existsSync(full('writing.html'))) routes.push('/writing')
if (isDir(full('writing'))) {
  for (const name of readdirSync(full('writing')).sort()) {
    if (name.endsWith('.html')) routes.push(`/writing/${name.slice(0, -'.html'.length)}`)
  }
}

const routeHtml = new Map()
for (const route of routes) {
  const rel = route === '/' ? 'index.html' : `${route.slice(1)}.html`
  if (!existsSync(full(rel))) {
    fail(`routes: missing built file for ${route}: dist/${rel}`)
    continue
  }
  routeHtml.set(route, readFileSync(full(rel), 'utf8'))
}

check('routes', () => {
  if (!routes.includes('/')) fail('routes: dist/index.html is missing')
  if (!routes.includes('/writing')) fail('routes: dist/writing.html is missing')
  if (routeHtml.size === 0) fail('routes: no built route HTML files found')
  return `routes: ${routeHtml.size} built HTML routes from dist (${[...routeHtml.keys()].join(', ')})`
})

// ---------------------------------------------------------------------------
// Sitemap and per-route head/meta checks.
// ---------------------------------------------------------------------------

const sitemapUrlForRoute = new Map()

check('sitemap', () => {
  const sitemapPath = full('sitemap.xml')
  if (!existsSync(sitemapPath)) {
    fail('sitemap: dist/sitemap.xml is missing')
    return null
  }
  const xml = readFileSync(sitemapPath, 'utf8')
  const locs = [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)].map((m) => m[1].trim())
  if (locs.length === 0) fail('sitemap: no <loc> entries found')

  const seenRoutes = new Map()
  for (const loc of locs) {
    let url
    try {
      url = new URL(loc)
    } catch {
      fail(`sitemap: invalid URL <loc>${loc}</loc>`)
      continue
    }
    if (url.protocol !== 'https:' || url.host !== 'raffaysajjad.com') {
      fail(`sitemap: URL must be https://raffaysajjad.com (apex, no www): ${loc}`)
      continue
    }
    if (url.search || url.hash) {
      fail(`sitemap: URL must not have a query or hash: ${loc}`)
      continue
    }
    if (url.pathname !== '/' && url.pathname.endsWith('/')) {
      fail(`sitemap: URL must not end with a trailing slash: ${loc}`)
      continue
    }
    const route = url.pathname
    if (seenRoutes.has(route)) {
      fail(`sitemap: duplicate URL for ${route}: ${loc}`)
      continue
    }
    seenRoutes.set(route, loc)
    sitemapUrlForRoute.set(route, loc)
  }

  const routeSet = new Set(routes)
  const sitemapSet = new Set(sitemapUrlForRoute.keys())
  for (const route of routeSet) {
    if (!sitemapSet.has(route)) fail(`sitemap: missing <loc> for built route ${route}`)
  }
  for (const route of sitemapSet) {
    if (!routeSet.has(route)) fail(`sitemap: <loc> ${sitemapUrlForRoute.get(route)} has no built route file`)
  }

  return `sitemap: ${sitemapSet.size} apex <loc> URLs match the ${routeSet.size} built routes (no trailing slashes)`
})

check('h1', () => {
  for (const [route, html] of routeHtml) {
    const count = (html.match(/<h1\b/gi) || []).length
    if (count !== 1) fail(`h1: ${route} has ${count} <h1> tags (expected exactly 1)`)
  }
  return `h1: exactly one <h1> on each of ${routeHtml.size} routes`
})

check('titles', () => {
  const seen = new Map()
  for (const [route, html] of routeHtml) {
    const matches = [...html.matchAll(/<title>([\s\S]*?)<\/title>/gi)]
    if (matches.length !== 1) {
      fail(`titles: ${route} has ${matches.length} <title> tags (expected exactly 1)`)
      continue
    }
    const title = matches[0][1].trim()
    if (!title) {
      fail(`titles: ${route} has an empty <title>`)
      continue
    }
    if (seen.has(title)) {
      fail(`titles: duplicate <title> "${title}" on ${seen.get(title)} and ${route}`)
      continue
    }
    seen.set(title, route)
  }
  return `titles: ${routeHtml.size} non-empty unique <title> values`
})

check('descriptions', () => {
  const seen = new Map()
  for (const [route, html] of routeHtml) {
    const metas = tags(html, 'meta').filter((tag) => (attr(tag, 'name') || '').toLowerCase() === 'description')
    if (metas.length !== 1) {
      fail(`descriptions: ${route} has ${metas.length} meta name="description" tags (expected exactly 1)`)
      continue
    }
    const description = (attr(metas[0], 'content') || '').trim()
    if (!description) {
      fail(`descriptions: ${route} has an empty meta description`)
      continue
    }
    if (seen.has(description)) {
      fail(`descriptions: duplicate meta description on ${seen.get(description)} and ${route}`)
      continue
    }
    seen.set(description, route)
  }
  return `descriptions: ${routeHtml.size} non-empty unique meta descriptions`
})

const canonicalHrefForRoute = new Map()

check('canonical', () => {
  for (const [route, html] of routeHtml) {
    const links = tags(html, 'link').filter(
      (tag) => (attr(tag, 'rel') || '').toLowerCase() === 'canonical',
    )
    if (links.length !== 1) {
      fail(`canonical: ${route} has ${links.length} <link rel="canonical"> tags (expected exactly 1)`)
      continue
    }
    const href = (attr(links[0], 'href') || '').trim()
    if (!href) {
      fail(`canonical: ${route} has an empty canonical href`)
      continue
    }
    canonicalHrefForRoute.set(route, href)
    const expected = sitemapUrlForRoute.get(route)
    if (!expected) {
      fail(`canonical: ${route} canonical ${href} has no matching sitemap URL`)
      continue
    }
    if (href !== expected) {
      fail(`canonical: ${route} canonical ${href} does not equal sitemap URL ${expected}`)
    }
  }
  return `canonical: one rel=canonical per route matching its sitemap URL (${routeHtml.size} routes)`
})

check('open graph', () => {
  const required = ['og:title', 'og:description', 'og:url', 'og:image']
  for (const [route, html] of routeHtml) {
    const props = new Map()
    for (const tag of tags(html, 'meta')) {
      const property = attr(tag, 'property')
      if (!property) continue
      const content = attr(tag, 'content') || ''
      if (!props.has(property)) props.set(property, [])
      props.get(property).push(content)
    }
    for (const key of required) {
      const values = props.get(key) || []
      if (values.length === 0 || values.every((value) => !value.trim())) {
        fail(`open graph: ${route} is missing ${key}`)
      }
    }
    const ogUrl = (props.get('og:url') || [])[0]?.trim()
    if (ogUrl) {
      const canonical = canonicalHrefForRoute.get(route) || sitemapUrlForRoute.get(route)
      if (!canonical || ogUrl !== canonical) {
        fail(`open graph: ${route} og:url ${ogUrl} does not equal canonical ${canonical || '(missing)'}`)
      }
    }
    const ogImage = (props.get('og:image') || [])[0]?.trim()
    if (ogImage && !/^https:\/\//.test(ogImage)) {
      fail(`open graph: ${route} og:image is not an absolute https URL: ${ogImage}`)
    }
  }
  return `open graph: title, description, url (= canonical) and absolute https image on ${routeHtml.size} routes`
})

check('json-ld', () => {
  let total = 0
  for (const [route, html] of routeHtml) {
    const scripts = [
      ...html.matchAll(/<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi),
    ]
    if (scripts.length === 0) fail(`json-ld: ${route} has no <script type="application/ld+json">`)
    scripts.forEach((match, index) => {
      total += 1
      try {
        JSON.parse(match[1].trim())
      } catch (err) {
        fail(
          `json-ld: ${route} script #${index + 1} does not parse with JSON.parse: ${
            err instanceof Error ? err.message : String(err)
          }`,
        )
      }
    })
  }
  return `json-ld: ${total} scripts on ${routeHtml.size} routes all parse with JSON.parse`
})

check('noindex', () => {
  for (const [route, html] of routeHtml) {
    if (/\bnoindex\b/i.test(html)) fail(`noindex: ${route} contains noindex`)
  }
  return `noindex: absent from all ${routeHtml.size} routes`
})

check('html lang', () => {
  for (const [route, html] of routeHtml) {
    if (!/<html\b[^>]*\blang\s*=\s*["']en["']/i.test(html)) {
      fail(`html lang: ${route} <html> is missing lang="en"`)
    }
  }
  return `html lang: lang="en" on all ${routeHtml.size} routes`
})

// ---------------------------------------------------------------------------
// Global files: feed, index RSS link, redirects, 404, robots.
// ---------------------------------------------------------------------------

check('feed', () => {
  const feedPath = full('feed.xml')
  if (!existsSync(feedPath)) {
    fail('feed: dist/feed.xml is missing')
    return null
  }
  const feed = readFileSync(feedPath, 'utf8')
  if (!feed.includes('<rss')) fail('feed: missing <rss>')
  if (!feed.includes('<atom:link')) fail('feed: missing <atom:link>')

  const links = [...feed.matchAll(/<link>([\s\S]*?)<\/link>/g)].map((m) => m[1].trim())
  if (links.length === 0) fail('feed: no <link> elements found')
  for (const link of links) {
    if (!/^https:\/\//.test(link)) fail(`feed: <link> is not absolute https: ${link || '(empty)'}`)
  }

  const items = [...feed.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1])
  items.forEach((item, index) => {
    for (const tagName of ['title', 'link', 'pubDate']) {
      const m = new RegExp(`<${tagName}>([\\s\\S]*?)<\\/${tagName}>`).exec(item)
      if (!m || !m[1].trim()) fail(`feed: item #${index + 1} is missing a non-empty <${tagName}>`)
    }
    const guid = (/<guid\b[^>]*>([\s\S]*?)<\/guid>/i.exec(item) || [])[1]
    if (!guid || !guid.trim()) fail(`feed: item #${index + 1} is missing a non-empty <guid>`)
    const itemLink = (/<link>([\s\S]*?)<\/link>/.exec(item) || [])[1]?.trim()
    if (itemLink && !/^https:\/\//.test(itemLink)) {
      fail(`feed: item #${index + 1} <link> is not absolute https: ${itemLink}`)
    }
  })

  const unescaped = feed.match(/&(?!amp;|lt;|gt;|quot;|apos;|#)/g)
  if (unescaped) {
    const where = /&(?!amp;|lt;|gt;|quot;|apos;|#)/.exec(feed)
    const near = where ? feed.slice(Math.max(0, where.index - 30), where.index + 30).replace(/\s+/g, ' ') : ''
    fail(`feed: ${unescaped.length} unescaped & character(s) (near "${near}")`)
  }
  return `feed: RSS 2.0 with atom:link, ${links.length} absolute https links, ${items.length} complete items, & escaped`
})

check('index RSS alternate', () => {
  const html = routeHtml.get('/')
  if (!html) {
    fail('index RSS alternate: dist/index.html is missing')
    return null
  }
  const found = tags(html, 'link').some(
    (tag) =>
      (attr(tag, 'rel') || '').toLowerCase() === 'alternate' &&
      (attr(tag, 'type') || '').toLowerCase() === 'application/rss+xml',
  )
  if (!found) fail('index RSS alternate: dist/index.html is missing <link rel="alternate" type="application/rss+xml">')
  return 'index RSS alternate: <link rel="alternate" type="application/rss+xml"> present in dist/index.html'
})

check('404', () => {
  if (!existsSync(full('404.html'))) fail('404: dist/404.html is missing')
  return '404: dist/404.html exists'
})

check('redirects', () => {
  const redirectsPath = path.join(root, 'public/_redirects')
  if (!existsSync(redirectsPath)) {
    fail('redirects: public/_redirects is missing')
    return null
  }
  const rules = readFileSync(redirectsPath, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
  const last = rules[rules.length - 1] || ''
  if (!/^\/\*\s+\/404\.html\s+404$/.test(last)) {
    fail(`redirects: public/_redirects must end with "/*  /404.html  404" (last rule: ${JSON.stringify(last)})`)
  }
  return 'redirects: public/_redirects ends with the /* -> /404.html 404 catch-all rule'
})

check('robots', () => {
  const robotsPath = full('robots.txt')
  if (!existsSync(robotsPath)) {
    fail('robots: dist/robots.txt is missing')
    return null
  }
  const robots = readFileSync(robotsPath, 'utf8')
  if (!/^Allow:\s*\/\s*$/m.test(robots)) fail('robots: dist/robots.txt is missing "Allow: /"')
  const publicRobots = path.join(root, 'public/robots.txt')
  if (existsSync(publicRobots)) {
    const source = readFileSync(publicRobots, 'utf8')
    const sitemap = /^Sitemap:\s*(\S+)\s*$/m.exec(source)
    if (sitemap) {
      const re = new RegExp(`^Sitemap:\\s*${escapeRegExp(sitemap[1])}\\s*$`, 'm')
      if (!re.test(robots)) fail(`robots: dist/robots.txt is missing the sitemap line ${sitemap[0].trim()}`)
    }
  }
  return 'robots: Allow: / and sitemap line present in dist/robots.txt'
})

// ---------------------------------------------------------------------------
// Leak, draft, source map and secret checks.
// ---------------------------------------------------------------------------

const TEXT_EXTS = /\.(?:html|js|css|xml|json|map)$/i

check('leaks', () => {
  const distTextFiles = allFiles.filter((rel) => TEXT_EXTS.test(rel)).map((rel) => full(rel))
  const targets = [...distTextFiles]
  const knowledgePath = path.join(root, 'netlify/functions/knowledge.json')
  if (!existsSync(knowledgePath)) fail('leaks: netlify/functions/knowledge.json is missing')
  else targets.push(knowledgePath)

  for (const file of targets) {
    const text = readFileSync(file, 'utf8')
    const lines = text.split(/\r?\n/)
    for (let i = 0; i < lines.length; i += 1) {
      const match = LEAK_RE.exec(lines[i])
      if (match) {
        const where = path.relative(root, file)
        fail(`leaks: retired claim "${match[0]}" in ${where}:${i + 1}`)
      }
    }
  }
  return `leaks: no retired claims in ${distTextFiles.length} dist text files + knowledge.json`
})

check('draft slugs', () => {
  const draftsDir = path.join(root, 'drafts')
  const slugs = new Set()
  if (isDir(draftsDir)) {
    for (const name of readdirSync(draftsDir)) {
      if (!name.endsWith('.ts')) continue
      const text = readFileSync(path.join(draftsDir, name), 'utf8')
      for (const match of text.matchAll(/slug:\s*'([^']+)'/g)) slugs.add(match[1])
    }
  }
  const buffers = new Map(allFiles.map((rel) => [rel, readFileSync(full(rel))]))
  for (const slug of slugs) {
    const needle = Buffer.from(slug)
    for (const [rel, buf] of buffers) {
      if (buf.includes(needle)) fail(`draft slugs: draft slug "${slug}" appears in dist/${rel}`)
    }
  }
  return `draft slugs: none of ${slugs.size} draft slug(s) from drafts/*.ts appear in ${allFiles.length} dist files`
})

check('sourcemaps', () => {
  const maps = allFiles.filter((rel) => rel.endsWith('.map'))
  if (maps.length > 0) fail(`sourcemaps: ${maps.length} .map file(s) in dist: ${maps.join(', ')}`)
  return `sourcemaps: no .map files in dist (${allFiles.length} files checked)`
})

check('secrets', () => {
  const needles = ['ANTHROPIC_API_KEY', 'sk-ant-']
  let hits = 0
  for (const rel of allFiles) {
    const buf = readFileSync(full(rel))
    for (const term of needles) {
      if (buf.includes(Buffer.from(term))) {
        fail(`secrets: "${term}" found in dist/${rel}`)
        hits += 1
      }
    }
  }
  if (hits === 0) return `secrets: no ANTHROPIC_API_KEY or sk-ant- strings in ${allFiles.length} dist files`
  return null
})

// ---------------------------------------------------------------------------
// Report.
// ---------------------------------------------------------------------------

for (const line of summaries) console.log(line)

if (failures.length > 0) {
  console.error('')
  console.error(`validate: ${failures.length} failure(s):`)
  for (const message of failures) console.error(`  - ${message}`)
  process.exit(1)
}

console.log(`validate: all ${summaries.length} checks passed`)
