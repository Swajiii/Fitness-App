import { NavLink, useLocation } from 'react-router-dom'
import Icon, { type IconName } from './Icon.tsx'

type Tab = { to: string; label: string; icon: IconName }

const LEFT: Tab[] = [
  { to: '/', label: 'Quests', icon: 'quests' },
  { to: '/food', label: 'Food', icon: 'food' },
]

const RIGHT: Tab[] = [
  { to: '/workout', label: 'Workout', icon: 'workout' },
  { to: '/profile', label: 'Profile', icon: 'profile' },
]

function renderTab({ to, label, icon }: Tab, pathname: string) {
  // Goal setup lives under the Quests tab
  const alsoActive = to === '/' && pathname === '/goals'

  return (
    <NavLink
      key={to}
      to={to}
      end={to === '/'}
      className={({ isActive }) => (isActive || alsoActive ? 'nav-item active' : 'nav-item')}
    >
      <Icon name={icon} />
      {label}
    </NavLink>
  )
}

function BottomNav({ onQuickLog }: { onQuickLog: () => void }) {
  const { pathname } = useLocation()

  return (
    <nav className="nav" aria-label="Main">
      {LEFT.map((tab) => renderTab(tab, pathname))}
      <button type="button" className="nav-plus" aria-label="Quick log" onClick={onQuickLog}>
        <Icon name="plus" />
      </button>
      {RIGHT.map((tab) => renderTab(tab, pathname))}
    </nav>
  )
}

export default BottomNav
