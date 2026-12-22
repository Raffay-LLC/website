/** Diagram keys, kept apart from the components so data files can import them. */
export const DIAGRAM_NAMES = [
  'error-layers',
  'front-door',
  'capture-joins',
  'find-understand-buy',
  'robots-trap',
] as const

export type DiagramName = (typeof DIAGRAM_NAMES)[number]
