import type { Article } from '../types'

const article: Article = {
  slug: 'a-rollout-step-nobody-ran',
  title: 'One stale line in the planner config took down every request',
  summary:
    "On 3 December, every request on our agent platform failed before the planner read it. The code and the change behind it were correct, but a rollout step was skipped and one flag turned the stale MCP entry into an outage. The error message hid both. I found the cause and did not write the fallback that looked safer. Two weeks of crash data showed where agents fail.",
  published: '2026-12-22',
  category: 'Agent reliability',
  tags: ['agents', 'mcp', 'incidents', 'orchestration', 'reliability'],
  author: 'Raffay Sajjad',
  kind: 'technical-note',
  status: 'published',
  toc: true,
  references: [
    {
      title: 'Model Context Protocol: specification',
      href: 'https://modelcontextprotocol.io/specification',
      publisher: 'Model Context Protocol',
    },
  ],
  blocks: [
    {
      type: 'p',
      text: "I spent the morning of 3 December blocked on my own tickets. Every request I sent to the internal agent workspace I work on came back with the same sentence, “Something went wrong while it was working.” I was not the only one seeing it. The daily crash report for the development environment listed the planner as the crashed agent every time.",
    },
    {
      type: 'p',
      text: "The workspace has the same basic structure as most multi-agent systems. A planner reads each request, decides which specialists should handle it (one reads store pages, one pulls marketing numbers, one drafts A/B tests) and hands the work over. The planner runs first on every request, so when it fails, no specialist ever hears about the request. For as long as this lasted, nothing got through.",
    },
    { type: 'h2', text: 'What the logs said underneath', id: 'message' },
    {
      type: 'p',
      text: "The message the user saw gave no useful detail, but the workflow log had more.",
    },
    {
      type: 'terminal',
      title: 'workflow log · dev',
      lines: [
        { kind: 'err', text: '[router] @planner failed: Child Workflow execution failed — Activity task failed —' },
        { kind: 'err', text: '         mcp connection lookup for planner (project-tool) failed: registry replied 404' },
        { text: '[turn.failed] Something went wrong while it was working.' },
      ],
      caption: 'Read from the bottom up: the user, then the router, then the activity that actually knew.',
    },
    {
      type: 'p',
      text: "The error passes through three systems. The user gets a generic message, and the router only knows that the planner's child workflow failed. The activity that failed had the real cause. Before the planner reads the request, it looks up its connection to a project-management MCP server, and the registry replies that the server does not exist, so the planner never got as far as thinking.",
    },
    {
      type: 'diagram',
      name: 'error-layers',
      alt: 'Three layers of the same error. The activity passed up the full cause: the connection lookup for the planner failed because the registry replied 404, which names the agent, the server and the status. The router passed up only that the planner\'s child workflow failed. The user saw only: Something went wrong while it was working. A bar for each layer shows the information that survived shrinking from full, to which agent, to nothing useful.',
      caption: 'The same failure at each layer. Every hop summarised it, and every summary threw information away.',
    },
    {
      type: 'p',
      text: "Each layer summarised the failure for the layer above, and each summary lost information. By the time it reached a person it was useless.",
    },
    { type: 'h2', text: 'The rollout skipped a step', id: 'rollout' },
    {
      type: 'p',
      text: "A few days earlier a change had moved that integration. The planner would no longer hold its own connection to the project-management tool and would go through a personal agent that acts for the user. The change was correct, and its author had written down what had to happen after it merged. Publish a new planner version on dev without that MCP server and with an updated instruction, because once the change deployed, any planner still listing the server would fail on the connection lookup.",
    },
    {
      type: 'p',
      text: "That note predicted the outage almost exactly, but nobody ran the step. I checked which commit dev was running and found it was the new one. I also checked the planner manifest on main, which still declared the old server.",
    },
    {
      type: 'code',
      lang: 'json',
      code: '"mcps": [{ "name": "project-tool", "load": "always", … }]',
    },
    {
      type: 'p',
      text: "I don't think there is anyone to blame here, and “be more careful” is not a fix. The step was written in the right place by the person who understood it best. But a PR description is an instruction to a human, and the deploy had no way to know whether a human had followed it. The system went live in a state its own author had already described as broken, and nothing checked.",
    },
    { type: 'h2', text: 'Why one flag affected every request', id: 'load-always' },
    {
      type: 'p',
      text: "Even with the stale entry, this should have been a small bug. The planner almost never needs the project-management tool, since most requests are about funnels and tests. The stale line became an outage because of `load: always`.",
    },
    {
      type: 'p',
      text: "`always` means the agent resolves that server's connection at the start of every turn, before it knows what the request is. The alternative resolves a tool the first time the agent uses it. Eager loading is attractive on an orchestrator because the tool list is ready, the first call is faster and you find out early when something is misconfigured. On an orchestrator, finding out early also means failing early, on every request, including all the ones that would never have touched the tool.",
    },
    {
      type: 'p',
      text: "The stale entry broke the planner on every request from the moment the earlier change deployed.",
    },
    {
      type: 'diagram',
      name: 'front-door',
      alt: 'Every request enters the planner. At the start of each turn the planner resolves its tools, including a project-tool server marked load: always. The registry answers 404, so the turn fails before the planner reads the request. The three specialists behind it, a page reader, marketing analytics and a test designer, are never reached.',
      caption: 'One eagerly loaded tool the planner rarely needs, failing at the start of every turn, in front of everything else.',
    },
    { type: 'h2', text: 'The fix and the fallback I did not write', id: 'fix' },
    {
      type: 'p',
      text: 'The fix was three changes to the planner manifest and nothing else.',
    },
    {
      type: 'list',
      items: [
        'Removed the MCP server, so the planner no longer has tools of its own for that system.',
        "Rewrote the planner's instruction to match the new contract. It should read the project-management tool through the personal agent, and if the user has not connected it, say so in one line and point to the integrations page. It should not create a human task or delegate.",
        'Bumped the manifest version strictly, so nothing already published was overwritten.',
      ],
    },
    {
      type: 'p',
      text: "There was no runtime code and no migration. For the check after deploy, I used a fresh project and asked the planner for the most-scaled funnel so we can plan CRO tests. Passing meant the planner reached a proposal and produced the room's first change approval. A change approval is the sheet a person signs before a test goes live, and only the planner can create one. I pushed it that evening.",
    },
    {
      type: 'p',
      text: "The fix that looks safer is a fallback that drops an MCP server it cannot resolve and carries on. It would be a small change and an easy one to approve, but I didn't write it.",
    },
    {
      type: 'p',
      text: "A silent drop would have hidden this exact incident. The planner would have run without a tool it declared, nobody would have learned that the manifest and the registry disagreed, and the next mismatch, maybe on a tool that mattered, would have looked like the model being forgetful. Silent fallbacks make configuration bugs show up as behaviour bugs, and in an agent system those are the most expensive kind to debug because the first suspect is always the model.",
    },
    {
      type: 'p',
      text: "I want something in between. A missing capability should report itself as unavailable, so the turn continues, the agent tells the user that the integration isn't connected, and the log names the server and the reason. That changes the contract between every agent and the registry, so it needs its own design discussion instead of a line hidden in an incident fix that people will review in two minutes.",
    },
    {
      type: 'p',
      text: "Reading the activity code, I found a branch that returns “The workspace has not connected this server” when a connection is missing. That branch was the graceful path already written into the code, but it could never run on a 404 because the HTTP resolver threw before the code reached it. I filed that as its own follow-up.",
    },
    { type: 'h2', text: 'The crash data from the next two weeks', id: 'data' },
    {
      type: 'p',
      text: "After this the team started logging every crashed agent turn and every failed tool call with a cause, and posting a daily summary. Over the first two weeks on the development environment, fewer than one turn in a hundred crashed, and roughly one in ten had a failed tool call somewhere. Routing, meaning the planner's choice of which agent handles a request, failed zero times.",
    },
    {
      type: 'table',
      caption: 'Why agent turns crashed over two weeks',
      head: ['Cause', 'Share of crashes', 'Layer'],
      rows: [
        ['Model declined the request', 'Just under half', 'Model'],
        ['Runtime rejected the configured model name', 'About a quarter', 'Configuration'],
        ['Hit the per-turn request cap, or called a tool that does not exist', 'About one in six', 'Limits, tool contract'],
        ['Reply cut off at the output-token limit', 'Rare', 'Limits'],
        ['Activity heartbeat timed out', 'Rare', 'Infrastructure'],
      ],
    },
    {
      type: 'p',
      text: "Fewer than half the crashes were the model's own decision. The rest had nothing to do with what the model thought. In a later week, every crash came from the environment, including a billing limit on a provider account, agent copies the gateway didn't recognise, and an invalid credential. On a dashboard they all show as agent crashed.",
    },
    {
      type: 'p',
      text: "The data point I keep coming back to is not a crash. On a day with zero crashes, two agents each retried the same failing tool call a dozen times in a row. One of them kept asking for Shopify data from a store that had never connected a Shopify account. Nothing crashed and no alert fired, so a crash dashboard would have shown zero crashes for the day.",
    },
    {
      type: 'p',
      text: "When people call agents unreliable, they picture the model making a bad call. In our system, most failures, including this incident, happened before the model got a chance to make a decision.",
    },
    { type: 'h2', text: 'If you run an orchestrator', id: 'apply' },
    {
      type: 'p',
      text: "None of this is specific to our stack. A router, a LangGraph supervisor or a planner you wrote yourself all have the same two properties. They load things before they know what they need, and they sit in front of everything else. I would add these checks in this order.",
    },
    {
      type: 'list',
      ordered: true,
      items: [
        "Check declarations at deploy time. Every tool server, model and credential an agent declares should be checked against what exists, in CI and again at startup against the live registry. Fail the deploy before a user hits the error.",
        "Make rollout steps executable. If a change needs a follow-up publish, add a check that fails until it has happened, because a sentence in a PR description is not enforced.",
        'Default to lazy loading. Resolve at the start of a turn only what every request needs.',
        "Return “unavailable” as a result instead of throwing an exception, and never drop a declared capability silently.",
        'Carry the original error all the way to the user, even if it costs one extra line.',
        'Give every crash a layer (model, tool contract, limits, configuration, environment) and count by layer. A total alone does not show where the work is.',
        'Alert on repeats. The same tool with the same arguments failing three times should stop the loop even if nothing crashes.',
      ],
    },
    { type: 'h3', text: 'Sketch: fail the deploy when an agent declares something that is not there', id: 'sketch-deploy-check' },
    {
      type: 'code',
      lang: 'ts',
      code: "type AgentManifest = { name: string; model?: string; mcps?: { name: string }[] }\n\nexport function checkManifests(agents: AgentManifest[], registry: Set<string>, models: Set<string>) {\n  const problems: string[] = []\n  for (const agent of agents) {\n    if (!agent.model) problems.push(`${agent.name}: no explicit model`)\n    else if (!models.has(agent.model)) problems.push(`${agent.name}: unknown model ${agent.model}`)\n    for (const mcp of agent.mcps ?? []) {\n      if (!registry.has(mcp.name)) problems.push(`${agent.name}: declares unknown MCP server \"${mcp.name}\"`)\n    }\n  }\n  if (problems.length) throw new Error(`Manifest check failed:\\n${problems.join('\\n')}`)\n}",
      caption: 'Against our 3 December state this fails on the planner before anything deploys. The same check catches an agent with no pinned model, which is where stale fallback credentials hide.',
    },
    { type: 'h3', text: 'Sketch: stop an agent that keeps making the same failing call', id: 'sketch-repeat-guard' },
    {
      type: 'code',
      lang: 'ts',
      code: "export function makeRepeatGuard(limit = 3) {\n  const failures = new Map<string, number>()\n  return (tool: string, args: unknown, ok: boolean) => {\n    const key = `${tool}:${JSON.stringify(args)}`\n    if (ok) return void failures.delete(key)\n    const count = (failures.get(key) ?? 0) + 1\n    failures.set(key, count)\n    if (count >= limit) {\n      throw new Error(`${tool} failed ${count} times with the same arguments. Stopping instead of retrying.`)\n    }\n  }\n}",
      caption: 'Call it after every tool result in the loop. JSON.stringify is order-sensitive, so normalise argument keys first if your tools build them in different orders.',
    },
    {
      type: 'p',
      text: "The fix for 3 December was a few lines of JSON. Most of what I learned was around it: how a stale line could take down the planner, why the error message said nothing useful, and why the fallback that looked safest would have made the next incident harder to find.",
    },
    {
      type: 'note',
      text: 'The code in this article is illustrative, written for this post. It is not taken from the production system, and names in logs and config have been changed.',
    },
  ],
}

export default article
