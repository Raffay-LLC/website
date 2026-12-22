import type { ReactNode } from 'react'
import type { DiagramName } from './diagram-names'

/**
 * Hand-drawn article diagrams. Inline SVG so they take the page's colour
 * tokens and fonts (and follow light/dark mode). Classes are styled in
 * writing.css under `.dg`. Add a diagram here, then reference it from an
 * article with { type: 'diagram', name: '<key>', alt, caption }.
 */

type BoxProps = {
  x: number
  y: number
  w: number
  h: number
  tone?: 'ink' | 'accent' | 'mute' | 'fill'
  dashed?: boolean
}

function Box({ x, y, w, h, tone = 'ink', dashed }: BoxProps) {
  return <rect x={x} y={y} width={w} height={h} className={`dg-box dg-box-${tone}${dashed ? ' dg-dash' : ''}`} />
}

type ArrowProps = {
  x1: number
  y1: number
  x2: number
  y2: number
  tone?: 'ink' | 'accent' | 'mute'
  dashed?: boolean
}

/** A straight line with a filled head at (x2, y2). */
function Arrow({ x1, y1, x2, y2, tone = 'ink', dashed }: ArrowProps) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const size = 7
  const left = [x2 - size * Math.cos(angle - 0.45), y2 - size * Math.sin(angle - 0.45)]
  const right = [x2 - size * Math.cos(angle + 0.45), y2 - size * Math.sin(angle + 0.45)]
  const endX = x2 - (size - 1) * Math.cos(angle)
  const endY = y2 - (size - 1) * Math.sin(angle)
  return (
    <g>
      <line x1={x1} y1={y1} x2={endX} y2={endY} className={`dg-ln dg-ln-${tone}${dashed ? ' dg-dash' : ''}`} />
      <polygon points={`${x2},${y2} ${left[0]},${left[1]} ${right[0]},${right[1]}`} className={`dg-head dg-head-${tone}`} />
    </g>
  )
}

function Cross({ x, y, size = 6 }: { x: number; y: number; size?: number }) {
  return (
    <g className="dg-cross">
      <line x1={x - size} y1={y - size} x2={x + size} y2={y + size} />
      <line x1={x - size} y1={y + size} x2={x + size} y2={y - size} />
    </g>
  )
}

function Pin({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={10} className="dg-pin" />
      <text x={x} y={y + 4} className="dg-pin-t">
        {n}
      </text>
    </g>
  )
}

function T({
  x,
  y,
  children,
  c = '',
  anchor,
}: {
  x: number
  y: number
  children: ReactNode
  c?: string
  anchor?: 'start' | 'middle' | 'end'
}) {
  return (
    <text x={x} y={y} className={c} textAnchor={anchor}>
      {children}
    </text>
  )
}

/* ------------------------------------------------------------------ */
/* Rollout: how the error lost information on its way to the user     */
/* ------------------------------------------------------------------ */

function ErrorLayers() {
  const rows = [
    {
      layer: 'Activity',
      knew: 'knew the cause',
      lines: ['connection lookup for planner (project-tool)', 'failed: registry replied 404'],
      kept: 'the cause',
      bar: 144,
      tone: 'accent' as const,
    },
    {
      layer: 'Router',
      knew: 'knew which agent',
      lines: ['@planner failed: child workflow', 'execution failed'],
      kept: 'which agent',
      bar: 56,
      tone: 'ink' as const,
    },
    {
      layer: 'User',
      knew: 'saw a sentence',
      lines: ['Something went wrong while', 'it was working.'],
      kept: 'nothing useful',
      bar: 6,
      tone: 'ink' as const,
    },
  ]
  return (
    <>
      <T x={0} y={14} c="dg-m dg-s dg-mute">LAYER</T>
      <T x={112} y={14} c="dg-m dg-s dg-mute">WHAT IT PASSED UP</T>
      <T x={496} y={14} c="dg-m dg-s dg-mute">WHAT SURVIVED</T>
      {rows.map((row, i) => {
        const y = 30 + i * 88
        return (
          <g key={row.layer}>
            <T x={0} y={y + 30} c="dg-b">{row.layer}</T>
            <T x={0} y={y + 48} c="dg-s dg-mute">{row.knew}</T>
            <Box x={112} y={y} w={360} h={64} tone={row.tone} />
            {row.lines.map((line, l) => (
              <T key={l} x={128} y={y + 27 + l * 19} c={i === 2 ? '' : 'dg-m dg-code'}>
                {line}
              </T>
            ))}
            {i < 2 ? (
              <>
                <Arrow x1={292} y1={y + 66} x2={292} y2={y + 86} tone="mute" />
                <T x={302} y={y + 80} c="dg-m dg-xs dg-mute">summarised</T>
              </>
            ) : null}
            <rect x={496} y={y + 16} width={144} height={10} className="dg-track" />
            <rect x={496} y={y + 16} width={row.bar} height={10} className={i === 0 ? 'dg-bar' : 'dg-bar dg-bar-weak'} />
            <T x={496} y={y + 46} c="dg-m dg-s">{row.kept}</T>
          </g>
        )
      })}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Rollout: the planner as the front door                             */
/* ------------------------------------------------------------------ */

function FrontDoor() {
  const specialists = ['Page reader', 'Marketing analytics', 'Test designer']
  return (
    <>
      <T x={0} y={34} c="dg-m dg-s dg-mute">EVERY REQUEST</T>
      {[78, 128, 178].map((y) => (
        <Arrow key={y} x1={0} y1={y} x2={118} y2={y} />
      ))}
      <Box x={120} y={44} w={244} h={176} tone="accent" />
      <T x={136} y={72} c="dg-b dg-l">Planner</T>
      <T x={136} y={96} c="dg-s dg-mute">resolves its tools at turn start</T>
      <Box x={136} y={108} w={212} h={48} tone="accent" dashed />
      <T x={150} y={128} c="dg-m dg-code">project-tool</T>
      <T x={150} y={146} c="dg-m dg-xs dg-acc">load: always</T>
      <T x={136} y={184} c="dg-s">registry: 404</T>
      <T x={136} y={204} c="dg-s dg-mute">fails before reading the request</T>
      <Cross x={346} y={64} size={7} />
      <T x={420} y={34} c="dg-m dg-s dg-mute">SPECIALISTS</T>
      {specialists.map((name, i) => {
        const y = 48 + i * 60
        return (
          <g key={name}>
            <line x1={366} y1={y + 24} x2={418} y2={y + 24} className="dg-ln dg-ln-mute dg-dash" />
            <Box x={420} y={y} w={220} h={48} tone="mute" dashed />
            <T x={436} y={y + 22} c="dg-mute">{name}</T>
            <T x={436} y={y + 38} c="dg-m dg-xs dg-mute">never reached</T>
          </g>
        )
      })}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Fifteen PRs: nine failures, pinned to the joins where they lived   */
/* ------------------------------------------------------------------ */

const CAPTURE_FAILURES = [
  'Gateway rejected the agent name',
  'Fallback credential no longer valid',
  'Instructions required a blocked action',
  'Tool description contradicted instructions',
  'Page not checked against the store',
  'Real pages refused as “too large”',
  'Provider rejected the tool schema',
  'Tool listed with no handler',
  'Conversation ended on an assistant turn',
]

function CaptureJoins() {
  const cells = [
    { x: 56, w: 124, label: 'Instructions' },
    { x: 196, w: 124, label: 'Tool description' },
    { x: 336, w: 124, label: 'Code & filters' },
    { x: 476, w: 108, label: 'Tool registry' },
  ]
  return (
    <>
      <Box x={230} y={0} w={180} h={44} />
      <T x={320} y={27} anchor="middle" c="dg-b">Planner</T>
      <Arrow x1={320} y1={44} x2={320} y2={84} />
      <Pin x={344} y={64} n={1} />

      <Box x={230} y={84} w={180} h={44} />
      <T x={320} y={111} anchor="middle" c="dg-b">Gateway</T>
      <Arrow x1={320} y1={128} x2={320} y2={168} />

      <Box x={40} y={168} w={560} h={102} />
      <T x={56} y={192} c="dg-b">Worker</T>
      <T x={116} y={192} c="dg-s dg-mute">where the agent runs</T>
      {cells.map((cell) => (
        <g key={cell.label}>
          <Box x={cell.x} y={206} w={cell.w} h={48} tone="fill" />
          <T x={cell.x + cell.w / 2} y={235} anchor="middle" c="dg-s">
            {cell.label}
          </T>
        </g>
      ))}
      <Pin x={188} y={230} n={4} />
      <Pin x={328} y={230} n={3} />
      <Pin x={576} y={206} n={8} />

      <Arrow x1={170} y1={270} x2={170} y2={330} />
      <Pin x={196} y={300} n={2} />
      <Pin x={224} y={300} n={7} />
      <Pin x={252} y={300} n={9} />
      <Box x={40} y={330} w={260} h={58} tone="fill" />
      <T x={56} y={355} c="dg-b">Model provider API</T>
      <T x={56} y={375} c="dg-s dg-acc">the model itself: no failures</T>

      <Arrow x1={470} y1={270} x2={470} y2={330} />
      <Box x={340} y={330} w={260} h={58} />
      <T x={356} y={355} c="dg-b">Browser + page reader</T>
      <T x={356} y={375} c="dg-s dg-mute">read-only, phone width</T>

      <Arrow x1={470} y1={388} x2={470} y2={440} />
      <Pin x={440} y={414} n={5} />
      <Pin x={500} y={414} n={6} />
      <Box x={340} y={440} w={260} h={44} />
      <T x={356} y={467} c="dg-b">Store page</T>

      <line x1={0} y1={512} x2={640} y2={512} className="dg-rule" />
      {CAPTURE_FAILURES.map((label, i) => {
        const col = i < 5 ? 0 : 1
        const row = i < 5 ? i : i - 5
        const x = col === 0 ? 10 : 330
        const y = 540 + row * 26
        return (
          <g key={label}>
            <Pin x={x} y={y - 4} n={i + 1} />
            <T x={x + 20} y={y} c="dg-s">
              {label}
            </T>
          </g>
        )
      })}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Shopping: find → understand → buy                                  */
/* ------------------------------------------------------------------ */

function FindUnderstandBuy() {
  const steps = [
    { n: '01', title: 'Find', reads: ['crawled indexes,', 'product feeds'], control: ['robots.txt, URLs,', 'feed quality'] },
    { n: '02', title: 'Understand', reads: ['page HTML + JSON-LD,', 'often without JavaScript'], control: ['rendering, markup,', 'consistency'] },
    { n: '03', title: 'Buy', reads: ['a checkout API', 'on your side'], control: ['protocol integration,', 'offer logic'] },
  ]
  return (
    <>
      {steps.map((step, i) => {
        const x = i * 222
        return (
          <g key={step.title}>
            <Box x={x} y={0} w={196} h={196} tone={i === 2 ? 'mute' : 'ink'} dashed={i === 2} />
            <T x={x + 16} y={26} c="dg-m dg-xs dg-mute">{step.n}</T>
            <T x={x + 16} y={52} c="dg-b dg-l">{step.title}</T>
            <T x={x + 16} y={82} c="dg-m dg-xs dg-mute">AGENT READS</T>
            <T x={x + 16} y={101} c="dg-s">{step.reads[0]}</T>
            <T x={x + 16} y={118} c="dg-s">{step.reads[1]}</T>
            <T x={x + 16} y={148} c="dg-m dg-xs dg-mute">YOU CONTROL</T>
            <T x={x + 16} y={167} c="dg-s">{step.control[0]}</T>
            <T x={x + 16} y={184} c="dg-s">{step.control[1]}</T>
            {i < 2 ? <Arrow x1={x + 198} y1={98} x2={x + 220} y2={98} /> : null}
          </g>
        )
      })}
      <path d="M 0 214 V 222 H 418 V 214" className="dg-ln dg-ln-accent" />
      <T x={0} y={246} c="dg-b dg-acc">Cheap to fix. Where most stores fail.</T>
      <T x={444} y={240} c="dg-s dg-mute">Approved merchants only,</T>
      <T x={444} y={258} c="dg-s dg-mute">and built on the first two.</T>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Shopping: the robots.txt group-matching trap                       */
/* ------------------------------------------------------------------ */

function RobotsTrap() {
  return (
    <>
      <Box x={0} y={0} w={300} h={262} tone="fill" />
      <T x={14} y={26} c="dg-m dg-code dg-mute"># robots.txt</T>
      <Box x={12} y={40} w={276} h={86} tone="accent" />
      <T x={26} y={64} c="dg-m dg-code">User-agent: OAI-SearchBot</T>
      <T x={26} y={86} c="dg-m dg-code">Allow: /</T>
      <T x={26} y={110} c="dg-m dg-code dg-mute"># nothing else here</T>
      <Box x={12} y={142} w={276} h={106} tone="mute" dashed />
      <T x={26} y={166} c="dg-m dg-code">User-agent: *</T>
      <T x={26} y={188} c="dg-m dg-code">Disallow: /cart</T>
      <T x={26} y={210} c="dg-m dg-code">Disallow: /checkout</T>
      <T x={26} y={232} c="dg-m dg-code">Disallow: /account</T>

      <Box x={400} y={40} w={240} h={44} />
      <T x={416} y={67} c="dg-m dg-code">OAI-SearchBot</T>
      <Arrow x1={398} y1={62} x2={290} y2={82} tone="accent" />
      <T x={400} y={106} c="dg-s dg-mute">follows only the most specific</T>
      <T x={400} y={124} c="dg-s dg-mute">group that names it</T>
      <line x1={398} y1={78} x2={296} y2={190} className="dg-ln dg-ln-mute dg-dash" />
      <Cross x={332} y={150} />
      <T x={346} y={156} c="dg-m dg-xs dg-mute">ignored</T>

      <Box x={400} y={150} w={240} h={98} tone="accent" />
      <T x={416} y={176} c="dg-b">Result</T>
      <T x={416} y={198} c="dg-s dg-acc">/checkout is open to it</T>
      <T x={416} y={222} c="dg-s dg-mute">Fix: repeat the Disallow lines</T>
      <T x={416} y={240} c="dg-s dg-mute">inside every named group</T>
    </>
  )
}

const DIAGRAMS: Record<DiagramName, { width: number; height: number; Body: () => ReactNode }> = {
  'error-layers': { width: 640, height: 290, Body: ErrorLayers },
  'front-door': { width: 640, height: 230, Body: FrontDoor },
  'capture-joins': { width: 640, height: 660, Body: CaptureJoins },
  'find-understand-buy': { width: 640, height: 266, Body: FindUnderstandBuy },
  'robots-trap': { width: 640, height: 264, Body: RobotsTrap },
}

export function Diagram({ name, alt }: { name: DiagramName; alt: string }) {
  const { width, height, Body } = DIAGRAMS[name]
  const titleId = `dg-${name}-title`
  return (
    <svg
      className="dg"
      viewBox={`-4 -4 ${width + 8} ${height + 8}`}
      role="img"
      aria-labelledby={titleId}
      preserveAspectRatio="xMidYMin meet"
    >
      <title id={titleId}>{alt}</title>
      <Body />
    </svg>
  )
}
