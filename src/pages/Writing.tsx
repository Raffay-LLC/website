import { WritingList } from '../components/WritingList'
import { WRITING_INTRO } from '../writing'

export default function Writing() {
  return (
    <main id="main" className="wr-page">
      <div className="wrap">
        <h1 className="wr-index-title">Writing</h1>
        <p className="wr-intro">{WRITING_INTRO}</p>
        <WritingList />
      </div>
    </main>
  )
}
