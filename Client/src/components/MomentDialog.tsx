import { useEffect, useRef } from 'react'
import type { Moment } from '../data/appState.ts'

// Celebration shown for quest complete, level up and similar events
function MomentDialog({ moment, onClose }: { moment: Moment; onClose: () => void }) {
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    button.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="overlay center" role="dialog" aria-modal="true" aria-labelledby="moment-title">
      <div className="backdrop" />
      <div className="win sys moment">
        <div className="muted">{moment.kicker}</div>
        <h2 id="moment-title">{moment.title}</h2>
        <p>{moment.text}</p>
        <button ref={button} type="button" className="btn primary wide" onClick={onClose}>
          Continue
        </button>
      </div>
    </div>
  )
}

export default MomentDialog
