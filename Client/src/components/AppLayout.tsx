import { useCallback, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useAppState } from '../data/appState.ts'
import BottomNav from './BottomNav.tsx'
import MomentDialog from './MomentDialog.tsx'
import QuickLog from './QuickLog.tsx'

function AppLayout() {
  const [quickLogOpen, setQuickLogOpen] = useState(false)
  const closeQuickLog = useCallback(() => setQuickLogOpen(false), [])
  const { moment, closeMoment, toast } = useAppState()
  const { pathname } = useLocation()

  return (
    <div className="phone">
      <div className="phone-content" inert={quickLogOpen || moment !== null}>
        {/* keyed by path so each screen starts scrolled to the top */}
        <main key={pathname} className="screen">
          <Outlet />
        </main>
        <BottomNav onQuickLog={() => setQuickLogOpen(true)} />
      </div>
      {quickLogOpen && <QuickLog onClose={closeQuickLog} />}
      {moment && <MomentDialog moment={moment} onClose={closeMoment} />}
      <div role="status">{toast && <div className="toast">{toast}</div>}</div>
    </div>
  )
}

export default AppLayout
