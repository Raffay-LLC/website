import type { Article } from '../types'

const article: Article = {
  slug: 'making-an-agent-look-at-a-web-page',
  title: 'Fifteen pull requests to make an agent look at a web page',
  summary:
    "Our CRO agents were proposing A/B tests for product pages they had never seen. The fix was the smallest useful job an agent can have: open the page, take a screenshot, report what is there. It took fifteen pull requests in six days, and the model was the one part that never needed fixing.",
  published: '2026-12-22',
  category: 'Agent reliability',
  tags: ['agents', 'tool-calling', 'reliability', 'cro', 'anthropic'],
  author: 'Raffay Sajjad',
  kind: 'technical-note',
  status: 'published',
  toc: true,
  references: [
    {
      title: 'Tool use with Claude',
      href: 'https://docs.anthropic.com/en/docs/build-with-claude/tool-use',
      publisher: 'Anthropic',
    },
    {
      title: 'Function calling (strict mode and supported schemas)',
      href: 'https://platform.openai.com/docs/guides/function-calling',
      publisher: 'OpenAI',
    },
    { title: 'Zod: schema validation for TypeScript', href: 'https://zod.dev', publisher: 'Zod' },
  ],
  blocks: [
    {
      type: 'p',
      text: "In an onboarding test in early December, our planner agent wrote a conversion hypothesis about a product page, then asked a human for a phone screenshot of that page. The hypothesis came first. The screenshot was an afterthought.",
    },
    {
      type: 'p',
      text: "That is the whole problem with agents that propose changes to things they cannot see. The workflow was conversion-rate optimisation on an internal agent platform I work on: agents take a store, find where the funnel loses people, write hypotheses and turn the best one into a test a person can approve. Every step was reasoning about pages from analytics and memory. None of them had looked.",
    },
    {
      type: 'p',
      text: "So we gave one agent a deliberately small job. Open the page in a real browser at phone width, take a screenshot, and report the price, the offer and the shipping line it sees. It only reads. It never adds anything to a cart. Between 3 and 8 December I merged fifteen pull requests to get that working, and each one moved the failure one step further along.",
    },
    { type: 'h2', text: 'What broke, in order', id: 'timeline' },
    {
      type: 'diagram',
      name: 'capture-joins',
      alt: 'The path of a capture request, from the planner through the gateway to the worker, then to the model provider API on one side and the browser and page reader, then the store page, on the other. Nine numbered failures are pinned to the joins. 1, between planner and gateway: the gateway rejected the agent name. 2, 7 and 9, between the worker and the model provider: a fallback credential that was no longer valid, a tool schema the provider rejected, and a conversation that ended on an assistant turn. 3 and 4, inside the worker: instructions that required an action the code filter blocks, and a tool description that contradicted the instructions. 8, at the tool registry: a tool listed with no handler. 5 and 6, between the page reader and the store page: a page not checked against the store in the request, and real pages refused as too large. The model provider box notes that the model itself had no failures.',
      caption: 'Every failure between “agent published” and “agent returns a screenshot”, pinned to where it lived.',
    },
    {
      type: 'p',
      text: "Look at where the pins sit. None of them is on the model. Every failure lived at a join: between the gateway and the worker, the prompt and the code, our schema and the provider's, the URL and the store. If you are building anything with an orchestrator, specialists and tools that touch real systems, you have the same joins, and I'd bet on finding some of these in them.",
    },
    { type: 'h2', text: 'Each fix exposed the next hop', id: 'next-hop' },
    {
      type: 'p',
      text: "The first failure was the plainest. The agent was published to run on the gateway, the gateway accepts a fixed list of agent names, and this one was not on it:",
    },
    {
      type: 'terminal',
      title: 'gateway · create run',
      lines: [
        { kind: 'err', text: 'Orchestrator create run failed (400): payload.agent: Invalid enum value.' },
        { kind: 'err', text: "Expected 'orchestrator' | 'agent-a' | … , received 'page-capture'" },
      ],
    },
    {
      type: 'p',
      text: "The gateway doesn't own a browser anyway; the worker does. One line of config moved it. The agent dispatched, and every turn died on the model call with an authentication error. It didn't name a provider, so it fell through to a default chain whose fallback credential was no longer valid on dev. The planner and the researcher name theirs explicitly and had never touched that path. Pinning the provider fixed the agent.",
    },
    {
      type: 'p',
      text: "The general finding mattered more. At that moment, any agent without an explicit model was broken on dev and nobody knew, because the failure only appeared on first use. Default chains are where stale credentials hide. An agent without a pinned model should fail at boot, not at its first turn with a user watching.",
    },
    { type: 'h2', text: 'The words have to agree with the code', id: 'contradiction' },
    {
      type: 'p',
      text: "The agent is read-only, and that is enforced where it should be: the browser runs behind a request filter that blocks add-to-cart calls. But the goal we handed the browser for the cart page said “add one item first if the cart is empty”. The instructions asked for exactly what the filter prevents, so the loop could only end without an answer.",
    },
    {
      type: 'p',
      text: "The tool description had the same contradiction. It said the tool adds an item when the cart is empty, while the agent's own instructions said never add an item yourself. The description is the text the model reads when it decides how to call a tool, so when it disagrees with the instructions, the model gets two orders and there is no telling which one it will follow. Now they all say the same thing: an empty cart is a fact, reported in one line.",
    },
    {
      type: 'p',
      text: "Enforcing a rule in code is right. It doesn't excuse the prompt from describing the same world. If the code and the words disagree, the model doesn't fail loudly. It loops, or it apologises for something it never tried.",
    },
    { type: 'h2', text: 'Measure what the model sees, not what you downloaded', id: 'too-large' },
    {
      type: 'p',
      text: "Once the browser path worked, the page-reading tool started refusing ordinary product pages. It rejected anything over 2 MB of raw HTML, measured before stripping scripts, styles and inline JSON. A modern storefront product page is several megabytes of markup around a few kilobytes of copy a person would actually read.",
    },
    {
      type: 'p',
      text: "The limit was measuring the wrong thing. Now it measures what the model receives. HTML is reduced to text first, preferring `<main>`, then `<article>`, then the whole document, so navigation, footers and JSON don't eat the budget, and the result is clipped at 12,000 characters. A separate 8 MB cap on the download still guards memory, and a later change checks the declared `content-length` before fetching, so a 7 MB JSON file is refused without being downloaded.",
    },
    {
      type: 'code',
      lang: 'ts',
      code: "const MAX_DOWNLOAD = 8 * 1024 * 1024 // guards memory, not readability\nconst MAX_TEXT = 12_000 // what the model actually receives\n\nexport async function readPage(res: Response): Promise<string> {\n  const declared = Number(res.headers.get('content-length') ?? 0)\n  if (declared > MAX_DOWNLOAD) return 'Page too large to download.'\n  const html = await res.text()\n  const text = extractText(html) // prefer <main>, then <article>; drop scripts, styles, JSON\n  return text.length > MAX_TEXT ? text.slice(0, MAX_TEXT) + '\\n[clipped]' : text\n}",
      caption: 'extractText is whatever HTML-to-text step you already use. The order is the point: check the declared size, extract, then measure.',
    },
    { type: 'h2', text: 'Your registry is not the provider', id: 'schema' },
    {
      type: 'p',
      text: "The tool's input schema was a discriminated union: a product page needs a URL, a cart page doesn't. Our registry accepted it. Anthropic's API did not:",
    },
    {
      type: 'terminal',
      title: 'model provider · 400 response',
      lines: [{ kind: 'err', text: 'input_schema does not support oneOf, allOf, or anyOf at the top level' }],
    },
    {
      type: 'p',
      text: "Turns died before the page opened. The schema is now one flat object, the “product pages need a URL” rule lives in validation, and the registry rejects top-level unions so the next tool can't ship the same mistake. Providers disagree about JSON Schema in ways that only show up at call time, and a registry that validates against the spec rather than against each provider proves nothing.",
    },
    {
      type: 'code',
      lang: 'ts',
      code: "import { z } from 'zod'\n\n// What the provider sees: one plain object, no top-level anyOf.\nexport const captureInputSchema = {\n  type: 'object',\n  properties: {\n    page: { type: 'string', enum: ['product', 'cart'] },\n    url: { type: 'string', description: 'Required when page is \"product\".' },\n  },\n  required: ['page'],\n} as const\n\n// The rule the union used to express moves into validation.\nexport const CaptureInput = z\n  .object({ page: z.enum(['product', 'cart']), url: z.string().url().optional() })\n  .refine((v) => v.page !== 'product' || v.url, { message: 'A product page needs its url.' })",
    },
    {
      type: 'p',
      text: "Fixing the schema exposed two smaller bugs underneath. The handler rebuilt the input and dropped the URL, so the browser always started at the store's home page. And the goal asked the model to set phone width and take a screenshot, which the code had already done, so the model kept adding a caveat that it couldn't switch to mobile. It was telling the truth about an instruction that shouldn't have been there.",
    },
    { type: 'h2', text: 'Errors get worse every time an agent retells them', id: 'paraphrase' },
    {
      type: 'p',
      text: "When the schema was rejected, the planner told the user it was a page-capture failure. That is a reasonable summary and it was wrong in the way that costs time: it sent people to look at the browser, which had nothing wrong with it.",
    },
    {
      type: 'p',
      text: "The last failure of the week had the same shape. The lead CRO agent crashed twice in twenty seconds in production:",
    },
    {
      type: 'terminal',
      title: 'production crash log · lead CRO agent',
      lines: [
        { kind: 'err', text: 'This model does not support assistant message prefill.' },
        { kind: 'err', text: 'The conversation must end with a user message.' },
      ],
      caption: 'Twice in twenty seconds. The planner then handed the work to a smaller fallback agent.',
    },
    {
      type: 'p',
      text: "Our Anthropic adapter converted a leading assistant turn into a user turn but never guarded a trailing one. A retry can leave the agent's own last reply at the end of the conversation, and newer models reject that. The planner then handed the work to a smaller fallback agent, and the tester was told something had happened but never saw the error. The guard is three lines, and the test for it fails without them (18 pass, 1 fail) and passes with them (19 of 19).",
    },
    {
      type: 'code',
      lang: 'ts',
      code: "type Message = { role: 'user' | 'assistant'; content: string }\n\n// Retries and continuations can leave an assistant turn at the end.\n// Models without prefill support reject that request outright.\nexport function endOnUserTurn(messages: Message[]): Message[] {\n  const last = messages.at(-1)\n  return last?.role === 'assistant'\n    ? [...messages, { role: 'user', content: 'Continue.' }]\n    : messages\n}",
    },
    {
      type: 'p',
      text: "This is why my test prompts now end with something like this one, from 8 December: “If a pull times out or a metric name is rejected, tell me exactly what failed and what you tried.” It makes the agent carry the original error instead of a summary of it, and it shows straight away whether the platform underneath is passing that error up at all.",
    },
    { type: 'h2', text: 'Removed, not built', id: 'removed' },
    {
      type: 'p',
      text: "One failure looked like a missing feature. The CRO room listed a customer-profile tool for the researcher, and nothing in the code handled it, so any turn that reached for it died. The obvious response is to build the handler.",
    },
    {
      type: 'p',
      text: "I removed it from the room instead. Nobody had asked for that capability, building it would have meant designing a feature inside a bug fix, and the honest state of the system was that the tool did not exist. The production check afterwards was the behaviour I wanted: asked for it, the researcher said it wasn't available and offered the tools it did have. An agent that knows what it can't do is more useful than one with a longer tool list.",
    },
    { type: 'h2', text: 'The fix I care about most never fired', id: 'wrong-store' },
    {
      type: 'p',
      text: "The page the agent opened came from configuration, and nothing checked it against the store the request was actually about. In the wrong setup, the agent could have read one store's page and reported its price and shipping line as facts about another, with a real screenshot to make it convincing.",
    },
    {
      type: 'p',
      text: "This never happened in production. I found it reading the code, and it is the fix I'd defend hardest. The page is now tied to the store in the request, and if they don't match, the capture says it cannot look. Every other failure on the list ended with no answer. This one would have ended with a confident wrong answer, and a wrong answer with a screenshot attached is the most persuasive kind there is.",
    },
    {
      type: 'p',
      text: "The same principle reached the design side. A mockup made without a capture is now labelled schematic, with the missing reference listed, before anyone reviews it.",
    },
    { type: 'h2', text: 'How I knew it worked', id: 'verified' },
    {
      type: 'p',
      text: "On 8 December, the capture agent opened a live product page in production, then the cart, and returned the page text and a 1170×2532 screenshot. That was the bar from the start: not “the tests pass” but a real page, read by the agent, in the environment users touch.",
    },
    { type: 'h2', text: 'Before you ship a tool-calling agent', id: 'apply' },
    {
      type: 'p',
      text: "Each of these is one row of the table, turned into a check you can run before users find it for you.",
    },
    {
      type: 'list',
      ordered: true,
      items: [
        "Send every tool schema to every provider you route to, in a test. Anthropic rejects `anyOf`, `oneOf` and `allOf` at the top level of a tool's input schema, and strict modes elsewhere have their own limits. Your registry accepting it proves nothing.",
        "Read each tool's description next to the agent's instructions and what the code actually does. If any two disagree, fix the words, not just the code.",
        'Pin every agent to an explicit provider and model, and fail at startup when one is missing.',
        "Bind every address and credential an agent uses to the tenant the request is about, and refuse when they don't match.",
        'Measure inputs the way the model receives them. A page is its extracted text, not its bytes.',
        'If you retry or continue conversations, make every request end on a user turn.',
        'Show users the original error next to any summary an agent writes about it.',
        "Remove tools that have no handler. Make “I can't do this” an answer an agent is allowed to give.",
      ],
    },
    { type: 'h2', text: 'What the text reader still cannot do', id: 'open' },
    {
      type: 'p',
      text: "A page that renders entirely in JavaScript still reads as an empty shell to the text reader. That is not a bug to fix in the reader. It is the reason the browser capture exists, and why an agent should say which of the two it used when it reports what a page shows.",
    },
    {
      type: 'note',
      text: 'The code in this article is illustrative, written for this post. It is not taken from the production system, and names in logs and config have been changed.',
    },
  ],
}

export default article
