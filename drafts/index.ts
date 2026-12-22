import type { Article } from '../src/writing/types'
import { template } from './_template'

/** Local drafts, bundled only when DRAFTS=1 (`yarn drafts`). */
export const DRAFTS: Article[] = [template]
