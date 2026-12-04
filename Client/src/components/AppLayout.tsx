import { useCallback, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import BottomNav from './BottomNav.tsx'
import QuickLog from './QuickLog.tsx'

function AppLayout() {
  const [quickLogOpen, setQuickLogOpen] = useState(false)
  const closeQuickLog = useCallback(() => setQuickLogOpen(false), [])
  const { pathname } = useLocation()

  return (
    <div className="phone">
      <div className="phone-content" inert={quickLogOpen}>
        {/* keyed by path so each screen starts scrolled to the top */}
        <main key={pathname} className="screen">
          <Outlet />
        </main>
        <BottomNav onQuickLog={() => setQuickLogOpen(true)} />
      </div>
      {quickLogOpen && <QuickLog onClose={closeQuickLog} />}
    </div>
  )
}

export default AppLayout
