import type { Article } from '../types'

const article: Article = {
  slug: 'what-a-shopping-agent-needs-from-your-store',
  title: 'What a shopping agent needs from your store',
  summary:
    "Agent checkout protocols get the headlines, but an agent has to find and understand your products before it can buy one, and that is where most stores fail. A practical guide from both sides: building agents that read store pages, and making a storefront readable to them. With the current guidelines, a robots.txt that does what you think, and a script to test your own product pages.",
  published: '2026-12-22',
  category: 'Agentic commerce',
  tags: ['agentic-commerce', 'structured-data', 'ecommerce', 'agents', 'seo'],
  author: 'Raffay Sajjad',
  kind: 'technical-note',
  status: 'published',
  toc: true,
  references: [
    {
      title: 'Product structured data (merchant listings)',
      href: 'https://developers.google.com/search/docs/appearance/structured-data/product',
      publisher: 'Google Search Central',
    },
    {
      title: 'Merchant return policy (MerchantReturnPolicy) structured data',
      href: 'https://developers.google.com/search/docs/appearance/structured-data/return-policy',
      publisher: 'Google Search Central',
    },
    {
      title: 'Merchant shipping policy (ShippingService) structured data',
      href: 'https://developers.google.com/search/docs/appearance/structured-data/shipping-policy',
      publisher: 'Google Search Central',
    },
    {
      title: 'Agentic commerce: key concepts',
      href: 'https://developers.openai.com/commerce/guides/key-concepts',
      publisher: 'OpenAI',
    },
    {
      title: 'Universal Commerce Protocol',
      href: 'https://developers.google.com/universal-commerce-protocol',
      publisher: 'Google for Developers',
    },
    {
      title: 'Overview of OpenAI crawlers',
      href: 'https://developers.openai.com/api/docs/bots',
      publisher: 'OpenAI',
    },
    { title: 'The /llms.txt file', href: 'https://llmstxt.org/', publisher: 'llmstxt.org' },
  ],
  blocks: [
    {
      type: 'p',
      text: "Most conversations about AI shopping agents start at checkout. Which protocol, which payment token, which chat app. Those are real questions, but they are the last step. Before an agent can buy something from your store it has to find the product and understand it: what it is, what it costs today, whether the size is in stock, what shipping and returns look like. If it can't do that reliably, it never reaches your checkout, however well you've integrated it.",
    },
    {
      type: 'p',
      text: "I have worked on both sides of this. I build agents that open store pages and report what is on them, and I have worked on making a storefront easier for machines to read. The failures look the same from both directions, and almost none of them need a new protocol to fix. This is what I would check on any store, in the order I would check it, with the current guidelines where they exist.",
    },
    { type: 'h2', text: 'Three steps, and where stores fail', id: 'three-steps' },
    {
      type: 'diagram',
      name: 'find-understand-buy',
      alt: 'Three steps from a question to an order. Find: the agent reads crawled indexes and product feeds; you control robots.txt, URLs and feed quality. Understand: the agent reads page HTML and JSON-LD, often without JavaScript; you control rendering, markup and consistency. Buy: the agent calls a checkout API on your side; you control protocol integration and offer logic. Find and Understand are bracketed as cheap to fix and where most stores fail. Buy is limited to approved merchants and built on the first two.',
      caption: 'How an agent gets from a question to an order, and what you control at each step.',
    },
    {
      type: 'p',
      text: "The first two steps are cheap to fix and most stores have gaps in them. The third is expensive, still limited to approved merchants on the major platforms, and depends on the first two anyway: both big checkout protocols start from a product feed. So start at the top.",
    },
    { type: 'h2', text: 'Read your page the way an agent does', id: 'read-like-an-agent' },
    {
      type: 'p',
      text: "A person looks at a product page. An agent fetches it, frequently without running JavaScript, reduces it to text and pulls out a handful of facts. Anything that only appears after client-side rendering, or only inside an image, is a guess or a gap.",
    },
    {
      type: 'p',
      text: "Page weight matters here in a way it doesn't for people. Agent page readers have size limits, and you don't control them. The page reader on the agents I work on first refused anything over 2 MB of raw HTML, and it turned out that ordinary storefront product pages are several megabytes of markup around a few kilobytes of copy a person would read. The agent refused normal pages and carried on without them. We fixed our reader to measure the extracted text instead. External agents won't fix theirs for you.",
    },
    {
      type: 'p',
      text: "So treat page weight as an access problem, not just a speed problem. The quickest test takes a minute:",
    },
    {
      type: 'terminal',
      title: 'terminal',
      lines: [
        { kind: 'dim', text: '# Raw HTML size, as an agent downloads it' },
        { kind: 'cmd', text: 'curl -sL https://your-store.com/products/some-product | wc -c' },
        { kind: 'dim', text: '' },
        { kind: 'dim', text: '# Is the price in the HTML at all, before any JavaScript runs?' },
        { kind: 'cmd', text: String.raw`curl -sL https://your-store.com/products/some-product | grep -o '79\.00' | head -1` },
      ],
      caption: 'If the price, variants, shipping line or reviews are missing from the raw HTML, an agent that does not render JavaScript will not see them.',
    },
    { type: 'h2', text: 'Structured data that answers the buyer’s questions', id: 'structured-data' },
    {
      type: 'p',
      text: "Visible text gets read; structured data gets trusted. JSON-LD lets you state the facts a buyer asks about in a form no one has to interpret. Most stores have the basics, a name, an image, a price. The gaps are usually in the questions people ask just before they buy: is my size in stock, when will it arrive, and can I send it back.",
    },
    {
      type: 'code',
      lang: 'json',
      code: String.raw`{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Merino crew-neck sweater, navy",
  "sku": "CREW-NVY-M",
  "gtin12": "012345678905",
  "image": "https://example.com/img/crew-navy.jpg",
  "brand": { "@type": "Brand", "name": "Example" },
  "offers": {
    "@type": "Offer",
    "url": "https://example.com/products/crew-neck?size=m&color=navy",
    "price": "79.00",
    "priceCurrency": "USD",
    "availability": "https://schema.org/InStock",
    "shippingDetails": {
      "@type": "OfferShippingDetails",
      "shippingRate": { "@type": "MonetaryAmount", "value": "0", "currency": "USD" },
      "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "US" },
      "deliveryTime": {
        "@type": "ShippingDeliveryTime",
        "handlingTime": { "@type": "QuantitativeValue", "minValue": 0, "maxValue": 1, "unitCode": "DAY" },
        "transitTime": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 5, "unitCode": "DAY" }
      }
    },
    "hasMerchantReturnPolicy": {
      "@type": "MerchantReturnPolicy",
      "applicableCountry": "US",
      "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
      "merchantReturnDays": 30,
      "returnMethod": "https://schema.org/ReturnByMail",
      "returnFees": "https://schema.org/FreeReturn"
    }
  },
  "aggregateRating": { "@type": "AggregateRating", "ratingValue": "4.6", "reviewCount": "212" }
}`,
      caption: 'One variant of one product. For products with sizes and colours, model the family as a ProductGroup with hasVariant, so an agent can tell which exact item is in stock.',
    },
    {
      type: 'p',
      text: "You don't have to repeat shipping and returns on every product. Google supports a store-wide return policy on your Organization markup (since 2024) and a store-wide shipping policy (since late 2025), with product-level details overriding them where they differ. That is the right shape: one policy, stated once, exceptions where they exist.",
    },
    {
      type: 'p',
      text: "Reviews deserve a specific mention. Many review widgets load in the browser after the page, which means the reviews are absent from the HTML an agent reads. Rendering at least the rating and a few reviews on the server makes them visible to every reader, not just the ones that run scripts.",
    },
    { type: 'h2', text: 'The bug that passes every glance', id: 'encoded-json-ld' },
    {
      type: 'p',
      text: "My favourite bug from this work produced no error at all. Structured data coming out of a CMS was being HTML-encoded on the way into the page, so the script tag contained `&quot;@type&quot;` instead of `\"@type\"`. In the page source it looked roughly right. Anyone skimming it would have approved it. Any parser expecting JSON got nothing, and nothing anywhere logged a failure. The data was simply missing for every machine that read the page.",
    },
    {
      type: 'p',
      text: "The lesson generalises: structured data fails silently. Validate it with a parser, on the rendered page, not by reading the template.",
    },
    { type: 'h2', text: 'The page, the markup and the checkout have to agree', id: 'consistency' },
    {
      type: 'p',
      text: "An agent that reads both your markup and your visible text will notice when they disagree, and so will the platforms that check your feed. A price of 79.00 in JSON-LD, 69.00 on the page because a test is running and 74.00 at checkout because of a bundle is three different answers to the simplest question a buyer has.",
    },
    {
      type: 'p',
      text: "This is harder than it sounds for stores that optimise conversion aggressively. Upsells, free gifts, tiered offers and prices that change by experiment are good for people and hard for machines. An agent has to know the price it will actually be charged. If your offer logic lives only in the front end, an agent will either quote the wrong number or give up. The fix is to make the offer you want an agent to see a first-class, server-side fact: the same in the markup, the feed and the checkout.",
    },
    { type: 'h2', text: 'Decide who gets in, deliberately', id: 'robots' },
    {
      type: 'p',
      text: "There is no longer one kind of bot. OpenAI, for example, documents a search crawler (OAI-SearchBot) that decides whether you appear in ChatGPT search, a separate crawler for model training (GPTBot), and a user-initiated fetcher (ChatGPT-User) that visits a page because a person asked about it. Its documentation says robots.txt rules may not apply to that last one, because a person started the request. Google separates Googlebot, which indexes for Search, from the Google-Extended token, which controls use for its AI models without affecting Search.",
    },
    {
      type: 'p',
      text: "Appearing in agent search and contributing to model training are separate business decisions, and your robots.txt should make them separately. One detail catches people: a crawler follows only the most specific group that names it. If you give OAI-SearchBot its own group, it ignores your rules under `User-agent: *`, including the ones keeping it out of checkout.",
    },
    {
      type: 'diagram',
      name: 'robots-trap',
      alt: 'A robots.txt with two groups. The first names OAI-SearchBot and only says Allow: /. The second, User-agent: *, disallows /cart, /checkout and /account. OAI-SearchBot follows only the most specific group that names it, so it reads the first group and ignores the second. The result: /checkout is open to it. The fix is to repeat the Disallow lines inside every named group.',
      caption: 'The most common robots.txt mistake once you start naming AI crawlers.',
    },
    {
      type: 'code',
      lang: 'text',
      code: String.raw`# Search and answer engines: allowed to read the catalogue
User-agent: OAI-SearchBot
User-agent: Googlebot
Allow: /
Disallow: /cart
Disallow: /checkout
Disallow: /account

# Model training: a separate decision (this example opts out)
User-agent: GPTBot
User-agent: Google-Extended
Disallow: /

# Everyone else
User-agent: *
Disallow: /cart
Disallow: /checkout
Disallow: /account

Sitemap: https://example.com/sitemap.xml`,
      caption: 'An example of the structure, not a recommendation on training. Note the cart and checkout rules are repeated inside the named group, because those crawlers will not read the * group.',
    },
    {
      type: 'p',
      text: "One thing I would do on any store: make these directives editable without a deploy. New agents appear every few months, and the people who should decide crawler access, usually SEO or growth, are rarely the people who ship code. When we moved this into the CMS, the decision moved to the right team.",
    },
    { type: 'h2', text: 'Broken links are walls', id: 'broken-links' },
    {
      type: 'p',
      text: "A person who lands on a 404 goes back and searches. An agent following a product link treats it as a fact: this product doesn't exist. Stale links in sitemaps, feeds, internal search and old campaign URLs all become dead ends. While building agents that research store pages, some of our earliest failures were product URLs that returned 404, links no shopper had complained about because no shopper had used them.",
    },
    {
      type: 'p',
      text: "Two rules help. Crawl your own product URLs on a schedule and treat a 404 on a product page as a bug. And when a product sells out, keep the page and mark it `OutOfStock` rather than removing it; an agent can recommend an alternative from a sold-out page, but not from a missing one.",
    },
    { type: 'h2', text: 'A script to test your own product pages', id: 'script' },
    {
      type: 'p',
      text: "This is the check I would run first on any store. It fetches a product page with no JavaScript, the way many agents do, and reports what a machine can actually get from it.",
    },
    {
      type: 'code',
      lang: 'ts',
      code: String.raw`// Usage: npx tsx agent-check.ts https://your-store.com/products/some-product
const url = process.argv[2]
const res = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'agent-readiness-check' } })
if (res.status !== 200) throw new Error(url + ' returned ' + res.status + ' (agents do not route around this)')
const html = await res.text()

const raw = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1].trim())
const parsed = raw.map((block) => {
  try { return JSON.parse(block) }
  catch { return { error: block.includes('&quot;') ? 'HTML-encoded JSON-LD' : 'invalid JSON' } }
})
const items = parsed.flatMap((d) => d['@graph'] ?? [d])
const product = items.find((d) => [d['@type']].flat().some((t) => t === 'Product' || t === 'ProductGroup'))
const offer = [product?.offers ?? product?.hasVariant?.[0]?.offers].flat()[0]

const text = html
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')

console.table({
  'raw HTML (KB)': Math.round(html.length / 1024),
  'readable text (KB)': Math.round(text.length / 1024),
  'JSON-LD blocks': raw.length,
  'JSON-LD errors': parsed.filter((d) => d.error).map((d) => d.error).join(', ') || 'none',
  'product markup': Boolean(product),
  price: offer?.price ?? 'missing',
  availability: offer?.availability ?? 'missing',
  'price visible in text': offer?.price ? text.includes(String(offer.price)) : 'n/a',
  'shipping in markup': Boolean(offer?.shippingDetails),
  'returns in markup': Boolean(offer?.hasMerchantReturnPolicy),
})`,
      caption: 'Deliberately simple. The visible-price check is a literal match, so 79.00 against $79 needs normalising, and store-wide shipping or return policies on your Organization markup will show as missing here.',
    },
    {
      type: 'p',
      text: "Run it across a sample of product pages, not one. The problems that matter are usually in a template variant, a product type or a CMS field that only some pages use.",
    },
    { type: 'h2', text: 'Checkout comes last', id: 'checkout' },
    {
      type: 'p',
      text: "There are now two open protocols for an agent to complete a purchase. OpenAI and Stripe's Agentic Commerce Protocol powers checkout inside ChatGPT, and starts from a product feed you submit and refresh. Google's Universal Commerce Protocol powers checkout on Google's AI surfaces, and starts from an eligible Merchant Center feed. As I write this, both are open to approved or selected merchants rather than everyone, and Google's checkout is limited to products eligible in the United States. If you are on a large commerce platform, much of the plumbing may come from the platform.",
    },
    {
      type: 'p',
      text: "Whichever you choose, the work underneath is the same as everything above: accurate product data, a price that holds from listing to order, clear stock, shipping and returns. A checkout integration on top of inconsistent data just lets an agent buy the wrong thing faster.",
    },
    { type: 'h2', text: 'A note on llms.txt', id: 'llms-txt' },
    {
      type: 'p',
      text: "An llms.txt file is a short Markdown file at your site root that points language models at your important pages. It is a community proposal, not a standard, and you shouldn't expect it to change much on its own. It is also cheap. I would add one that points at your catalogue, search and policies, and spend the real effort on the pages it points to.",
    },
    { type: 'h2', text: 'Checklist', id: 'checklist' },
    {
      type: 'list',
      ordered: true,
      items: [
        'Fetch product pages with JavaScript off. Price, variants, availability, shipping and reviews should all be in the HTML.',
        'Measure page weight as an agent would, and treat it as an access problem as well as a speed one.',
        'Mark up Product and Offer fully: price, currency, availability, identifiers, and variants as a ProductGroup.',
        'State shipping and returns once, store-wide, with product-level overrides where needed.',
        'Validate structured data with a parser on the rendered page. Check specifically for HTML-encoded JSON-LD.',
        'Make the price agree across markup, visible page, feed and checkout, including during experiments.',
        'Write robots.txt with separate decisions for search, training and user-initiated agents, and repeat your private-path rules in every named group.',
        'Make crawler rules editable by the team that owns the decision, without a deploy.',
        'Crawl your own product URLs and fix 404s. Keep sold-out products live and marked OutOfStock.',
        'Only then choose a checkout protocol, and start from the product feed it requires.',
      ],
    },
    {
      type: 'note',
      text: 'The code and markup in this article are illustrative, written for this post. Platform details reflect public documentation as of December 2026; agent commerce programmes are changing quickly, so check the linked sources before relying on eligibility or crawler behaviour.',
    },
  ],
}

export default article
