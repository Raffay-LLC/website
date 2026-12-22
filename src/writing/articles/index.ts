import type { Article } from '../types'
import rollout from './a-rollout-step-nobody-ran'
import capture from './making-an-agent-look-at-a-web-page'
import shopping from './what-a-shopping-agent-needs-from-your-store'

/**
 * Approved local articles. This is the one list of local articles: add imports
 * of approved article modules here and include them in PUBLISHED. Drafts never
 * belong in this file.
 */
export const PUBLISHED: Article[] = [capture, rollout, shopping]
