import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/theme.css'
import './styles/layout.css'
import './styles/screens.css'
import App from './App.tsx'
import AppStateProvider from './data/AppStateProvider.tsx'
import WorkoutProvider from './data/WorkoutProvider.tsx'
import './styles/workout.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AppStateProvider>
        <WorkoutProvider>
          <App />
        </WorkoutProvider>
      </AppStateProvider>
    </BrowserRouter>
  </StrictMode>,
)
