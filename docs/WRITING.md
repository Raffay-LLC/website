# Writing

Articles are typed TypeScript data rendered by React. There is no CMS, no Markdown library and no HTML injection: every article lives in a module, and every block is a typed object.

## From draft to published

1. Copy `drafts/_template.ts` to `drafts/<slug>.ts` and fill it in. The template has one example of every block type.
2. Add the new module to `drafts/index.ts`.
3. Run `yarn drafts` and preview the article at `/writing/<slug>` with `yarn drafts:preview`. Drafts are built into `dist-drafts/` and never into `dist/`.
4. The owner reviews the draft and approves it for publishing.
5. Move the file to `src/writing/articles/<slug>.ts`. Set `status: 'published'` and a real `published` date (YYYY-MM-DD, not in the future). Update `updated` only when the article is actually revised, and never set it earlier than `published`.
6. Add the module to `src/writing/articles/index.ts` (the one list of local articles).
7. Remove the article from `drafts/index.ts` and delete the copy under `drafts/`.
8. Run `yarn build && yarn lint`. The build validates every article and fails on a bad slug, date, URL, tag count or duplicate heading id.
9. Commit on a branch.

## Editorial rules

Every research article states, in order: the question, the baseline, the method, the versioned assets, the results, the controls, the limits, the prior art and how to reproduce it.

- Never bump a date to make an article look new. Change `published` only before first publication; use `updated` for real revisions.
- Label the kind honestly: `experiment`, `technical-note`, `analysis` or `commentary`.
- At most 5 tags. Every reference needs a title and a real `https://` link (or a site-relative `/` path).
- Keep the summary accurate: it is the page description and the RSS description.
- Use only `[label](https://…)` links and `` `code` `` inline; anything else renders as plain text.

## Privacy

`drafts/` is committed to a public repository. A draft in this repo is visible to anyone with access to the repository, even though production builds never include it. Truly private drafts must be kept outside the repository.

## Diagrams and terminal figures

- `{ type: 'diagram', name, alt, caption }` renders an inline SVG from `src/writing/diagrams.tsx`, drawn in a pencil-sketch style (wobbly pencil lines, handwritten Caveat labels, exact strings in mono). Diagrams use the page's colour tokens and fonts, so they follow light and dark mode. To add one, draw a component there and add its key to `src/writing/diagram-names.ts`. The `alt` text must describe everything the diagram shows.
- `{ type: 'terminal', title, lines, caption }` renders log or shell output as a terminal figure. Each line has `text` and an optional `kind`: `cmd` (shown with a `$` prompt), `out` (the default), `err` or `dim`. Use it for real output with names already sanitised. Use `code` blocks for source code.
- Never use screenshots of internal tools. Redraw the idea as a diagram instead.
