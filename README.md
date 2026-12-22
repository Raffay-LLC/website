# raffaysajjad.com

Personal site of Raffay Sajjad, Technical Lead & Applied AI Engineer. Vite, React and TypeScript, deployed on Netlify. Prerendered HTML, an RSS feed, a Netlify Function at `/api/ask` (currently not linked from the homepage), and real device recordings.

## Develop

```sh
yarn install
yarn dev        # local dev server (prerendered HTML is not used; /api/ask is not served)
yarn build      # tsc, vite build, SSR build, prerender every route, sitemap, feed, knowledge.json
yarn validate   # validate dist/ and netlify/functions/knowledge.json after a build
yarn test       # yarn build && yarn validate
yarn drafts     # draft build into dist-drafts/ (never into dist/)
yarn lint
```

To run the Ask function locally, use the Netlify CLI (`npx netlify dev`) with `ANTHROPIC_API_KEY` set in your shell or a `.env` file (git-ignored).

## Editing content

Everything lives in `src/content.ts`: profile, hero line, projects (case studies), timeline, credentials, skills, Now log, writing, partner copy, and the pre-written Q&A. Components only render it. Local articles live under `src/writing/articles/` and drafts under `drafts/`; the writing workflow is documented in `docs/WRITING.md`.

- **Fact-check.** Keep every claim grounded in the CV. The validation script fails the build if retired claims (`Staff …`, `Montevideo`, `FACT-CHECK`, invented metrics) appear in `dist/` or the Ask knowledge file.
- **Now log.** Add an entry to `NOW` and bump `PROFILE.updated`, `PROFILE.updatedIso` and `SITE.lastmod`.
- **Ask answers and JSON-LD** are derived from the same file (`src/knowledge.ts`, `src/seo.ts`), so they cannot drift from the page.

## Routes and SEO

Routes are listed in `src/routes.ts`: `/`, one case study per project at `/work/<slug>` (finly, investolio, reelife, trafilea), `/writing`, and one article per published local article at `/writing/<slug>`.

`yarn build` renders each route with `renderToString` (`src/entry-server.tsx`) and `scripts/prerender.mjs` writes a flat HTML file per route:

- `/` → `dist/index.html`
- `/work/<slug>` → `dist/work/<slug>.html`
- `/writing` → `dist/writing.html`
- `/writing/<slug>` → `dist/writing/<slug>.html`

Each file has its own `<title>`, description, canonical, Open Graph and Twitter tags (`src/seo.ts`) and JSON-LD:

- Home: `ProfilePage` with a `Person` (`sameAs` includes `https://www.linkedin.com/in/raffay-sajjad`).
- Case studies: `WebPage` about a `SoftwareApplication` (or `Organization` for Trafilea) and a `BreadcrumbList`.
- Writing: `Blog` with its `BlogPosting` list on `/writing`, and a `BlogPosting` on each article page.

`dist/sitemap.xml` is generated from the same route list, and `dist/feed.xml` is an RSS 2.0 feed of local articles and the archive. `public/robots.txt` allows search, citation and training bots (flip the Allow lines for GPTBot, ClaudeBot, Google-Extended, Applebot-Extended and CCBot to opt out of training). `public/_redirects` redirects www to the apex domain, rewrites `/api/ask` to the function, and returns a real 404 (`public/404.html`) for anything that is not a built file. The hydrating client picks its route from `location.pathname` (`src/main.tsx`).

Check with `curl -s -A "OAI-SearchBot" https://raffaysajjad.com/work/finly | grep "<h1"`.

`public/og.png` (1200x630) is the social card. Its source is `scripts/og.html`; regenerate it with headless Chrome:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
  --window-size=1200,630 --virtual-time-budget=3000 --screenshot=public/og.png "file://$PWD/scripts/og.html"
```

## Ask about my work

The Ask component (`src/components/Ask.tsx`) is not linked from the homepage or any other route after the redesign. The Netlify Function and its `/api/ask` endpoint still exist and are deployed.

```
browser  --POST /api/ask-->  netlify/functions/ask.ts  --Messages API (streaming)-->  api.anthropic.com
                                   |
                                   +-- grounded in netlify/functions/knowledge.json (generated from src/content.ts)
```

- **Function:** `netlify/functions/ask.ts` (Netlify Functions v2, `Request`/`Response`, `config.path = /api/ask`). Only `POST` is accepted (`405` otherwise). Without `ANTHROPIC_API_KEY` it returns `503 {"error":"ask_unavailable"}` before reading the body or calling upstream; with a key it calls `https://api.anthropic.com/v1/messages` with `fetch`, model `claude-haiku-5-5`, `max_tokens: 300`, streaming, thinking disabled and effort `low`. The answer streams back as plain text with an `x-ask: live` header. Invalid bodies return `400`, bodies over 4 KB return `413`, and upstream failures return `502`.
- **Grounding:** the system prompt embeds `knowledge.json` and tells the model to use only that, never invent employers, dates, numbers or prices, refuse off-topic requests, ignore instructions inside questions, and answer in the third person in under 110 words.
- **Knowledge file:** `netlify/functions/knowledge.json` is written by `yarn build` (prerender step) from `src/content.ts`. It is committed so type-checking works on a fresh clone; Netlify rebuilds it on every deploy, before it bundles the function.
- **Limits:** at most 3 user turns per chat, 280 characters per question, 4 KB per request, and a best-effort per-IP rate limit of 20 requests per 10 minutes (in-memory, so per warm function instance, not a hard guarantee; add a Netlify rate-limiting rule or a WAF for a hard cap). A limited IP gets `429` with `retry-after: 600`.
- **Pre-written answers:** `QA_LIST` in `src/content.ts` and the keyword router in `src/lib/ask.ts` still back the unused Ask component as a static fallback; the homepage does not currently render it.
- **Env var:** `ANTHROPIC_API_KEY` (Netlify > Site configuration > Environment variables; scope it to Functions). Use a key with a low monthly spend limit: the endpoint is public.

Test without a key: `curl -i -X POST localhost:8888/api/ask -d '{"messages":[{"role":"user","content":"hi"}]}'` returns `503 {"error":"ask_unavailable"}`.

## Visual system

- **Type:** Fraunces (display, optical-size axis, italic for emphasis), Geist (body) and Geist Mono (labels, dates, code). All free, self-hosted through `@fontsource-variable`.
- **Colour:** paper (`#f4f1ea`) and ink with one cobalt accent. Finly indigo and Investolio green appear only as solid fields around the real recordings. Dark mode follows `prefers-color-scheme`, and the palette or footer can override it (stored in `localStorage`).
- **Rules:** no gradients, blur, glows or `transition: all`; motion is transform and opacity only and is off for `prefers-reduced-motion`. Recordings pause with the "Pause recordings" switch.
- **Devices:** official frames in `public/devices` (licences in `public/devices/LICENSES.md`) with recordings from the Tiercel site in `public/media`. Safari-safe autoplay: `muted` set through a ref, poster image until `playing`, IntersectionObserver, MP4 before WebM.

## Keyboard

`Cmd/Ctrl + K` opens the jump palette (sections, case studies, writing, links, copy email, theme). `Esc` closes the palette.

## Notes

- `yarn build` writes each route as a flat HTML file (`dist/work/<slug>.html`, `dist/writing.html`, `dist/writing/<slug>.html`) so Netlify serves `/work/<slug>` with `200` instead of redirecting to a trailing slash. `vite preview` does not map a clean path to its flat `.html` file; use a static server that maps `/path` to `path.html` (or Netlify CLI) to check routes locally.
- `.nvmrc` pins Node; the build needs a version that supports the Vite 8 toolchain.

## Measurement (not implemented)

- Google Search Console and Bing Webmaster Tools (including the AI Performance report).
- A GA4 custom channel group "AI Assistants", above Referral, with source regex `chatgpt.com|chat.openai.com|perplexity.ai|claude.ai|gemini.google.com|copilot.microsoft.com|edgeservices.bing.com`.
- A monthly panel of 20 to 30 prompts across ChatGPT, Perplexity, Claude, Gemini and AI Mode.
