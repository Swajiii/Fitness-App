import { NavLink } from 'react-router-dom'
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

function renderTab({ to, label, icon }: Tab) {
  return (
    <NavLink
      key={to}
      to={to}
      end={to === '/'}
      className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
    >
      <Icon name={icon} />
      {label}
    </NavLink>
  )
}

function BottomNav({ onQuickLog }: { onQuickLog: () => void }) {
  return (
    <nav className="nav" aria-label="Main">
      {LEFT.map(renderTab)}
      <button type="button" className="nav-plus" aria-label="Quick log" onClick={onQuickLog}>
        <Icon name="plus" />
      </button>
      {RIGHT.map(renderTab)}
    </nav>
  )
}

export default BottomNav
