import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout.tsx'
import Food from './pages/Food.tsx'
import Profile from './pages/Profile.tsx'
import Quests from './pages/Quests.tsx'
import Workout from './pages/Workout.tsx'

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Quests />} />
        <Route path="food" element={<Food />} />
        <Route path="workout" element={<Workout />} />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
