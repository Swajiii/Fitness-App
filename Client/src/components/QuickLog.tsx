import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

// Entries without a destination are not built yet
const ACTIONS: { label: string; to?: string }[] = [
  { label: 'Food', to: '/food' },
  { label: 'Workout set', to: '/workout' },
  { label: 'Workout note', to: '/workout' },
  { label: 'Body weight' },
  { label: 'Water' },
]

function QuickLog({ onClose }: { onClose: () => void }) {
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeButton.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="quick-log-title">
      <div className="backdrop" onClick={onClose} />
      <div className="sheet">
        <h3 id="quick-log-title">Quick log</h3>
        {ACTIONS.map(({ label, to }) =>
          to ? (
            <Link key={label} to={to} className="sheet-item" onClick={onClose}>
              {label}
              <span className="muted">›</span>
            </Link>
          ) : (
            <button key={label} type="button" className="sheet-item" disabled>
              {label}
              <span>Coming soon</span>
            </button>
          ),
        )}
        <button ref={closeButton} type="button" className="btn wide" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  )
}

export default QuickLog
