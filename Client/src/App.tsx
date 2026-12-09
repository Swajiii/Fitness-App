import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout.tsx'
import AuthLayout from './components/AuthLayout.tsx'
import RequireAuth from './components/RequireAuth.tsx'
import ActiveWorkout from './pages/ActiveWorkout.tsx'
import AddFood from './pages/AddFood.tsx'
import ExerciseRecords from './pages/ExerciseRecords.tsx'
import Exercises from './pages/Exercises.tsx'
import Food from './pages/Food.tsx'
import Goals from './pages/Goals.tsx'
import Nutrients from './pages/Nutrients.tsx'
import Profile from './pages/Profile.tsx'
import Quests from './pages/Quests.tsx'
import RoutineEditor from './pages/RoutineEditor.tsx'
import Serving from './pages/Serving.tsx'
import SignIn from './pages/SignIn.tsx'
import SignUp from './pages/SignUp.tsx'
import TrainingPlan from './pages/TrainingPlan.tsx'
import Workout from './pages/Workout.tsx'
import WorkoutDetail from './pages/WorkoutDetail.tsx'

function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="signin" element={<SignIn />} />
        <Route path="signup" element={<SignUp />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<Quests />} />
          <Route path="goals" element={<Goals />} />
          <Route path="food" element={<Food />} />
          <Route path="food/add" element={<AddFood />} />
          <Route path="food/add/:foodId" element={<Serving />} />
          <Route path="food/nutrients" element={<Nutrients />} />
          <Route path="workout" element={<Workout />} />
          <Route path="workout/history/:workoutId" element={<WorkoutDetail />} />
          <Route path="workout/routines/:routineId" element={<RoutineEditor />} />
          <Route path="workout/active" element={<ActiveWorkout />} />
          <Route path="workout/exercises" element={<Exercises />} />
          <Route path="workout/exercises/:exerciseId" element={<ExerciseRecords />} />
          <Route path="profile" element={<Profile />} />
          <Route path="profile/plan" element={<TrainingPlan />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
