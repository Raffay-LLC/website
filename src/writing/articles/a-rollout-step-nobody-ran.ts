import type { Article } from '../types'

const article: Article = {
  slug: 'a-rollout-step-nobody-ran',
  title: 'The planner was fine. One line of its config took everything down.',
  summary:
    "On 3 December every request on our agent platform failed before the planner read a word of it. The code was correct and so was the change behind it. A rollout step was skipped, one flag turned that into an outage, and the error message hid both. How I found it, the robust-looking fix I refused to write, and what two weeks of crash data said about where agents actually break.",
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
      text: "I spent the morning of 3 December blocked on my own tickets. Every request I sent to the internal agent workspace I work on came back with the same sentence: “Something went wrong while it was working.” It was not just me. The daily crash report for the development environment had the same name on every crashed agent: the planner.",
    },
    {
      type: 'p',
      text: "That last detail is what made it serious. The workspace is shaped like most multi-agent systems. A planner reads each request, decides which specialists should handle it (one reads store pages, one pulls marketing numbers, one drafts A/B tests) and hands the work over. The planner is the front door. When it fails, no specialist ever hears about the request. For as long as this lasted, nothing got through.",
    },
    { type: 'h2', text: 'Two layers below the message', id: 'message' },
    {
      type: 'p',
      text: "The sentence the user saw said nothing. The workflow log said a lot more:",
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
      text: "That is three systems deep. The user gets a friendly line. The router knows the planner's child workflow failed. Only the activity knows why: before it reads the request, the planner looks up its connection to a project-management MCP server, and the registry answers that the server does not exist. The planner never got as far as thinking.",
    },
    {
      type: 'diagram',
      name: 'error-layers',
      alt: 'Three layers of the same error. The activity passed up the full cause: the connection lookup for the planner failed because the registry replied 404, which names the agent, the server and the status. The router passed up only that the planner\'s child workflow failed. The user saw only: Something went wrong while it was working. A bar for each layer shows the information that survived shrinking from full, to which agent, to nothing useful.',
      caption: 'The same failure at each layer. Every hop summarised it, and every summary threw information away.',
    },
    {
      type: 'p',
      text: "Every layer did its job and summarised the failure for the layer above, and every summary threw information away. By the time it reached a person it was useless. Remember that; it comes back at the end.",
    },
    { type: 'h2', text: 'The change was right. The rollout skipped a step.', id: 'rollout' },
    {
      type: 'p',
      text: "A few days earlier a change had moved that integration. The planner would no longer hold its own connection to the project-management tool; it would go through a personal agent that acts for the user. The change was correct, and its author had written down exactly what had to happen after it merged. Publish a new planner version on dev without that MCP server and with an updated instruction, because once the change deployed, any planner still listing the server would fail on the connection lookup.",
    },
    {
      type: 'p',
      text: "That note predicted the outage almost exactly. Nobody ran the step. I checked which commit dev was running (the new one) and what the planner manifest on main still declared (the old server):",
    },
    {
      type: 'code',
      lang: 'json',
      code: '"mcps": [{ "name": "project-tool", "load": "always", … }]',
    },
    {
      type: 'p',
      text: "I don't think there is anyone to blame here, and “be more careful” is not a fix. The step was written in the right place, by the person who understood it best. The trouble is that a PR description is an instruction to a human, and the deploy had no way to know whether a human had followed it. The system went live in a state its own author had already described as broken, and nothing checked.",
    },
    { type: 'h2', text: 'Why one flag made it total', id: 'load-always' },
    {
      type: 'p',
      text: "Even with the stale entry, this should have been a small bug. The planner almost never needs the project-management tool; most requests are about funnels and tests. What turned a stale line into an outage was `load: always`.",
    },
    {
      type: 'p',
      text: "`always` means the agent resolves that server's connection at the start of every turn, before it knows what the request is. The alternative resolves a tool the first time the agent reaches for it. Eager loading is attractive on an orchestrator: the tool list is ready, the first call is faster, and you find out early when something is misconfigured. That last benefit is the trap. On an orchestrator, finding out early means failing early, on every request, including all the ones that would never have touched the tool.",
    },
    {
      type: 'p',
      text: "So a stale entry did not break one feature. It broke the front door, for everyone, from the moment the earlier change deployed.",
    },
    {
      type: 'diagram',
      name: 'front-door',
      alt: 'Every request enters the planner. At the start of each turn the planner resolves its tools, including a project-tool server marked load: always. The registry answers 404, so the turn fails before the planner reads the request. The three specialists behind it, a page reader, marketing analytics and a test designer, are never reached.',
      caption: 'One eagerly loaded tool the planner rarely needs, failing at the start of every turn, in front of everything else.',
    },
    { type: 'h2', text: 'The fix, and the one I refused to write', id: 'fix' },
    {
      type: 'p',
      text: 'The fix was three changes to the planner manifest and nothing else:',
    },
    {
      type: 'list',
      items: [
        'Removed the MCP server. The planner no longer has tools of its own for that system.',
        "Rewrote the planner's instruction to match the new contract: read the project-management tool through the personal agent, and if the user has not connected it, say so in one line and point to the integrations page. No human task, no delegation.",
        'Bumped the manifest version strictly, so nothing already published was overwritten.',
      ],
    },
    {
      type: 'p',
      text: "No runtime code, no migration. The check after deploy was concrete: in a fresh project, ask the planner for the most-scaled funnel so we can plan CRO tests. Passing meant the planner reached a proposal and produced the room's first change approval, which is the sheet a person signs before a test goes live and which only the planner can create. I pushed it that evening.",
    },
    {
      type: 'p',
      text: "The fix that looks more robust is a fallback: if an MCP server cannot be resolved, drop it and carry on. It is a small change and an easy one to approve. I didn't write it.",
    },
    {
      type: 'p',
      text: "A silent drop would have made this exact incident invisible. The planner would have run without a tool it declared, nobody would have learned that the manifest and the registry disagreed, and the next mismatch, maybe on a tool that mattered, would have looked like the model being forgetful. Silent fallbacks turn configuration bugs into behaviour bugs. In an agent system those are the most expensive kind to debug, because the first suspect is always the model.",
    },
    {
      type: 'p',
      text: "What I actually want sits in between. A missing capability should report itself as unavailable: the turn continues, the agent tells the user that integration isn't connected, and the log names the server and the reason. That changes the contract between every agent and the registry, so it deserves its own design discussion, not a line hidden in an incident fix that people will review in two minutes.",
    },
    {
      type: 'p',
      text: "The part that stuck with me is that the graceful path already existed. Reading the activity code, I found a branch that returns “The workspace has not connected this server” when a connection is missing. It could never run on a 404, because the HTTP resolver threw before the code reached it. The right behaviour had been written and was unreachable. I filed that as its own follow-up.",
    },
    { type: 'h2', text: 'Was this a one-off?', id: 'data' },
    {
      type: 'p',
      text: "After this the team started logging every crashed agent turn and every failed tool call with a cause, and posting a summary each day. Over the first two weeks on the development environment, fewer than one turn in a hundred crashed, and roughly one in ten had a failed tool call somewhere. Routing, the planner's choice of which agent handles a request, failed zero times.",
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
      text: "Fewer than half the crashes were the model's own decision. The rest had nothing to do with what the model thought. A later week was starker: every crash came from the environment, a billing limit on a provider account, agent copies the gateway didn't recognise, an invalid credential. On a dashboard every one of them reads the same: agent crashed.",
    },
    {
      type: 'p',
      text: "The number I keep coming back to is not a crash at all. On a day with zero crashes, two agents each retried the same failing tool call a dozen times in a row. One of them kept asking for Shopify data from a store that had never connected a Shopify account. Nothing crashed and nothing alerted. A crash dashboard would have shown a perfect day.",
    },
    {
      type: 'p',
      text: "Put the incident and the data side by side and they say the same thing. When people call agents unreliable they picture the model making a bad call. In our system, most failures were the model never getting the chance to make one.",
    },
    { type: 'h2', text: 'If you run an orchestrator', id: 'apply' },
    {
      type: 'p',
      text: "None of this is specific to our stack. A router, a LangGraph supervisor or a planner you wrote yourself all have the same two properties: they load things before they know what they need, and they sit in front of everything else. These are the checks I would add, in the order I would add them.",
    },
    {
      type: 'list',
      ordered: true,
      items: [
        "Check declarations at deploy time. Every tool server, model and credential an agent declares should be checked against what exists, in CI and again at startup against the live registry. Fail the deploy, not the first user.",
        "Make rollout steps executable. If a change needs a follow-up publish, add a check that fails until it has happened. A sentence in a PR description is a wish.",
        'Default to lazy loading. Resolve at the start of a turn only what every request needs.',
        "Make “unavailable” a result, not an exception, and never drop a declared capability silently.",
        'Carry the original error all the way to the user, even if it costs one extra line.',
        'Give every crash a layer (model, tool contract, limits, configuration, environment) and count by layer. A total hides where the work is.',
        'Alert on repeats. The same tool with the same arguments failing three times should stop the loop, crash or no crash.',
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
      text: "The fix for 3 December was a few lines of JSON. What was worth writing down is everything around it: why a stale line could take down the front door, why the error said nothing useful, and why the fix that looked most robust would have made the next one harder to find.",
    },
    {
      type: 'note',
      text: 'The code in this article is illustrative, written for this post. It is not taken from the production system, and names in logs and config have been changed.',
    },
  ],
}

export default article
