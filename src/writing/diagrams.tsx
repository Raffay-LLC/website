import { createContext, useContext, type ReactNode } from 'react'
import '@fontsource-variable/caveat'
import type { DiagramName } from './diagram-names'

/**
 * Hand-drawn article diagrams. Inline SVG so they take the page's colour
 * tokens and fonts (and follow light/dark mode). Classes are styled in
 * writing.css under `.dg`. Add a diagram here, then reference it from an
 * article with { type: 'diagram', name: '<key>', alt, caption }.
 */

function Pin({ x, y, n }: { x: number; y: number; n: number }) {
  const filterId = useContext(PencilId)
  return (
    <g>
      <circle cx={x} cy={y} r={10} className="dg-pin" filter={filterId ? `url(#${filterId})` : undefined} />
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
      knew: 'knew the agent',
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
            <T x={0} y={y + 48} c="dg-t dg-mute">{row.knew}</T>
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
            <SBox x={496} y={y + 12} w={144} h={16} tone="mute" />
            {row.bar > 10 ? (
              <SBox x={496} y={y + 12} w={row.bar} h={16} tone="accent" hatch />
            ) : (
              <SLine x1={498} y1={y + 14} x2={498} y2={y + 26} tone="accent" />
            )}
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
      <Box x={136} y={108} w={212} h={48} tone="accent" dashed hatch />
      <T x={150} y={128} c="dg-m dg-code">project-tool</T>
      <T x={150} y={146} c="dg-m dg-code-s dg-acc">load: always</T>
      <T x={136} y={184} c="dg-s">registry: 404</T>
      <T x={136} y={204} c="dg-s dg-mute">fails before reading anything</T>
      <Cross x={346} y={64} size={7} />
      <T x={420} y={34} c="dg-m dg-s dg-mute">SPECIALISTS</T>
      {specialists.map((name, i) => {
        const y = 48 + i * 60
        return (
          <g key={name}>
            <SLine x1={366} y1={y + 24} x2={418} y2={y + 24} tone="mute" dashed passes={1} />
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
  'Description contradicted instructions',
  'Page not checked against the store',
  'Real pages refused as “too large”',
  'Provider rejected the tool schema',
  'Tool listed with no handler',
  'Conversation ended on assistant turn',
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
      <T x={128} y={192} c="dg-s dg-mute">where the agent runs</T>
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

      <SLine x1={0} y1={512} x2={640} y2={512} tone="mute" passes={1} />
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
    { n: '02', title: 'Understand', reads: ['HTML + JSON-LD,', 'often without JavaScript'], control: ['rendering, markup,', 'consistency'] },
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
      <SLine x1={0} y1={212} x2={0} y2={224} tone="accent" passes={1} />
      <SLine x1={0} y1={224} x2={418} y2={224} tone="accent" />
      <SLine x1={418} y1={224} x2={418} y2={212} tone="accent" passes={1} />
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
      <SLine x1={398} y1={78} x2={296} y2={190} tone="mute" dashed passes={1} />
      <Cross x={332} y={150} />
      <T x={344} y={170} c="dg-m dg-xs dg-mute">ignored</T>

      <Box x={400} y={150} w={240} h={98} tone="accent" />
      <T x={416} y={176} c="dg-b">Result</T>
      <T x={416} y={198} c="dg-s dg-acc">/checkout is open to it</T>
      <T x={416} y={222} c="dg-s dg-mute">Fix: repeat the Disallow lines</T>
      <T x={416} y={240} c="dg-s dg-mute">inside every named group</T>
    </>
  )
}


/* ------------------------------------------------------------------ */
/* Sketch style (preview): pencil lines, deterministic jitter         */
/* ------------------------------------------------------------------ */

/** Small seeded PRNG so server and client draw identical wobbles. */
function rng(seed: number) {
  let state = seed >>> 0 || 1
  return () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return ((state >>> 0) % 10000) / 10000
  }
}

type Tone = 'ink' | 'accent' | 'mute'

/** The pencil-grain filter id for the diagram being drawn (unique per diagram). */
const PencilId = createContext('')

/** Deterministic seed from coordinates, so every shape wobbles differently but identically on server and client. */
function seedOf(...values: number[]) {
  let h = 2166136261
  for (const v of values) {
    h ^= Math.round(v * 10)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function roughPath(x1: number, y1: number, x2: number, y2: number, r: () => number, amp = 2) {
  const j = () => (r() - 0.5) * 2 * amp
  const len = Math.hypot(x2 - x1, y2 - y1) || 1
  const ux = (x2 - x1) / len
  const uy = (y2 - y1) / len
  const bow = Math.min(len * 0.022, 4) * (r() < 0.5 ? -1 : 1)
  const mx = (x1 + x2) / 2 + j() - uy * bow
  const my = (y1 + y2) / 2 + j() + ux * bow
  const sx = x1 - ux * r() * 4 + j() * 0.6
  const sy = y1 - uy * r() * 4 + j() * 0.6
  const ex = x2 + ux * r() * 4 + j() * 0.6
  const ey = y2 + uy * r() * 4 + j() * 0.6
  const f = (n: number) => n.toFixed(1)
  return `M${f(sx)} ${f(sy)} Q${f(mx)} ${f(my)} ${f(ex)} ${f(ey)}`
}

function SLine({
  x1,
  y1,
  x2,
  y2,
  seed,
  tone = 'ink',
  passes = 2,
  dashed,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  seed?: number
  tone?: Tone
  passes?: number
  dashed?: boolean
}) {
  const filterId = useContext(PencilId)
  const r = rng(seed ?? seedOf(x1, y1, x2, y2))
  return (
    <g className={`sk-ln sk-${tone}${dashed ? ' sk-dash' : ''}`} filter={filterId ? `url(#${filterId})` : undefined}>
      {Array.from({ length: passes }, (_, i) => (
        <path key={i} d={roughPath(x1, y1, x2, y2, r)} className={i ? 'sk-pass2' : undefined} />
      ))}
    </g>
  )
}

function SBox({
  x,
  y,
  w,
  h,
  seed,
  tone = 'ink',
  dashed,
  hatch,
}: {
  x: number
  y: number
  w: number
  h: number
  seed?: number
  tone?: Tone
  dashed?: boolean
  hatch?: boolean
}) {
  seed = seed ?? seedOf(x, y, w, h)
  const r = rng(seed * 7 + 3)
  const lines: ReactNode[] = []
  if (hatch) {
    for (let k = -h; k < w; k += 9) {
      const ax = Math.max(x, x + k)
      const ay = y + h - Math.max(0, -k)
      const len = Math.min(w - Math.max(0, k), h - Math.max(0, -k))
      if (len < 6) continue
      const bx = ax + len
      const by = ay - len
      lines.push(<path key={k} d={roughPath(ax + 2, ay - 2, bx - 2, by + 2, r, 0.6)} />)
    }
  }
  return (
    <g>
      {hatch ? <g className={`sk-hatch sk-${tone}`}>{lines}</g> : null}
      <SLine x1={x} y1={y} x2={x + w} y2={y} seed={seed} tone={tone} dashed={dashed} />
      <SLine x1={x + w} y1={y} x2={x + w} y2={y + h} seed={seed + 1} tone={tone} dashed={dashed} />
      <SLine x1={x + w} y1={y + h} x2={x} y2={y + h} seed={seed + 2} tone={tone} dashed={dashed} />
      <SLine x1={x} y1={y + h} x2={x} y2={y} seed={seed + 3} tone={tone} dashed={dashed} />
    </g>
  )
}

function SArrow({
  x1,
  y1,
  x2,
  y2,
  seed,
  tone = 'ink',
  dashed,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  seed?: number
  tone?: Tone
  dashed?: boolean
}) {
  seed = seed ?? seedOf(x1, y1, x2, y2)
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const size = 9
  const hx1 = x2 - size * Math.cos(angle - 0.5)
  const hy1 = y2 - size * Math.sin(angle - 0.5)
  const hx2 = x2 - size * Math.cos(angle + 0.5)
  const hy2 = y2 - size * Math.sin(angle + 0.5)
  return (
    <g>
      <SLine x1={x1} y1={y1} x2={x2} y2={y2} seed={seed} tone={tone} dashed={dashed} />
      <SLine x1={hx1} y1={hy1} x2={x2} y2={y2} seed={seed + 11} tone={tone} passes={1} />
      <SLine x1={hx2} y1={hy2} x2={x2} y2={y2} seed={seed + 12} tone={tone} passes={1} />
    </g>
  )
}

function SCross({ x, y, seed = seedOf(x, y), size = 8 }: { x: number; y: number; seed?: number; size?: number }) {
  return (
    <g>
      <SLine x1={x - size} y1={y - size} x2={x + size} y2={y + size} seed={seed} tone="accent" />
      <SLine x1={x - size} y1={y + size} x2={x + size} y2={y - size} seed={seed + 1} tone="accent" />
    </g>
  )
}

type BoxTone = 'ink' | 'accent' | 'mute' | 'fill'

/** A box. 'fill' is a shaded panel: soft paper fill with a light pencil outline. */
function Box({ x, y, w, h, tone = 'ink', dashed, hatch }: { x: number; y: number; w: number; h: number; tone?: BoxTone; dashed?: boolean; hatch?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} className={tone === 'fill' ? 'sk-panel' : 'sk-paper'} />
      <SBox x={x} y={y} w={w} h={h} tone={tone === 'fill' ? 'mute' : tone} dashed={dashed} hatch={hatch} />
    </g>
  )
}

function Arrow(props: { x1: number; y1: number; x2: number; y2: number; tone?: Tone; dashed?: boolean }) {
  return <SArrow {...props} />
}

function Cross({ x, y, size = 7 }: { x: number; y: number; size?: number }) {
  return <SCross x={x} y={y} size={size} />
}

function PencilFilter({ id }: { id: string }) {
  return (
    <defs>
      <filter id={id} x="-2%" y="-2%" width="104%" height="104%">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="7" result="grain" />
        <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.2" />
      </filter>
    </defs>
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
      <PencilFilter id={`sk-${name}`} />
      <PencilId.Provider value={`sk-${name}`}>
        <Body />
      </PencilId.Provider>
    </svg>
  )
}
