import { useEffect, useState } from 'react'
import { needsConsent, readChoice, saveChoice } from '../lib/analytics'

/** Footer notice about analytics, plus a consent banner only where the law requires one. */
export function AnalyticsNotice() {
  const [required, setRequired] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let live = true
    void needsConsent().then((needed) => {
      if (!live || !needed) return
      setRequired(true)
      setOpen(readChoice() === null)
    })
    return () => {
      live = false
    }
  }, [])

  function choose(choice: 'on' | 'off') {
    saveChoice(choice)
    setOpen(false)
  }

  return (
    <>
      <p className="foot-note">
        This site uses <a href="https://policies.google.com/technologies/partner-sites">Google Analytics</a> to count
        visits.
        {required ? (
          <>
            {' '}
            <button type="button" className="link-btn" onClick={() => setOpen(true)}>
              Change cookie choice
            </button>
          </>
        ) : null}
      </p>
      {open ? (
        <section className="consent" aria-label="Cookie choice">
          <p>Can this site use Google Analytics cookies to see which pages people read? They aren't used for ads.</p>
          <div className="consent-actions">
            <button type="button" className="consent-btn" onClick={() => choose('on')}>
              Accept
            </button>
            <button type="button" className="consent-btn" onClick={() => choose('off')}>
              Decline
            </button>
          </div>
        </section>
      ) : null}
    </>
  )
}
