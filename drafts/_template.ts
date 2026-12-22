import type { Article } from '../src/writing/types'

/**
 * Copy this file to drafts/<slug>.ts, fill it in and add it to drafts/index.ts.
 * It has one example of every block type. The draft status keeps it out of
 * production builds.
 */
export const template: Article = {
  slug: 'example-draft-template',
  title: 'Example draft (template)',
  summary:
    'Write a two-sentence summary of what this article shows and why a reader should care.',
  published: '2026-12-22',
  category: 'Placeholder category',
  tags: ['template', 'draft', 'writing', 'placeholder', 'example'],
  author: 'Raffay Sajjad',
  kind: 'technical-note',
  status: 'draft',
  featured: true,
  toc: true,
  references: [
    {
      title: 'Replace with the title of a source you actually read',
      href: 'https://example.com/reference',
      publisher: 'Example publisher',
    },
  ],
  links: {
    code: 'https://example.com/code',
    data: 'https://example.com/data',
    demo: 'https://example.com/demo',
  },
  blocks: [
    {
      type: 'p',
      text: 'Write the question this article answers in one sentence. Use [a link](https://example.com) and `inline code` only where they help the reader.',
    },
    {
      type: 'h2',
      text: 'Question, baseline and method',
      id: 'question-baseline-method',
    },
    {
      type: 'p',
      text: 'Open with the question, the baseline you compare against and the method you used. Keep one idea per paragraph.',
    },
    {
      type: 'h3',
      text: 'Method details',
      id: 'method-details',
    },
    {
      type: 'p',
      text: 'Use an h3 for a sub-step inside a section. Give every h2 and h3 a unique id so anchors and the table of contents work.',
    },
    {
      type: 'list',
      items: [
        'Use a list for steps, controls or the assets you versioned.',
        'Keep each item to a single sentence.',
        'Delete this item if it does not earn its place.',
      ],
    },
    {
      type: 'list',
      ordered: true,
      items: [
        'Use an ordered list when the sequence matters.',
        'Describe the first step.',
        'Describe the second step.',
      ],
    },
    {
      type: 'code',
      lang: 'ts',
      caption: 'Replace this caption with what the snippet shows and the version it came from.',
      code: "// Replace with the smallest runnable snippet that supports the claim.\nconst example = 'code block'",
    },
    {
      type: 'quote',
      text: 'Use a quote only for a source you can cite; otherwise state the point in your own words.',
      cite: 'Name and source of the quoted material',
    },
    {
      type: 'table',
      caption: 'Replace with a caption naming the rows, columns and units.',
      head: ['Row', 'Baseline', 'Result'],
      rows: [
        ['Example row', 'Describe the baseline', 'State the measured result'],
        ['Second row', 'Describe the control', 'State what changed'],
      ],
    },
    {
      type: 'figure',
      src: '/og.png',
      alt: 'Describe what the figure shows for readers who cannot see it.',
      caption:
        'Replace with a caption that states what the figure shows and where the data came from.',
      width: 1200,
      height: 630,
    },
    {
      type: 'note',
      text: 'Use a note for a limitation, caveat or aside that would interrupt the main argument.',
    },
  ],
}
