import { createContext, useContext } from 'react'
import type { DayType, FoodEntry, GoalMode, Progress, Quest, Stat } from './types.ts'

export type Moment = { kicker: string; title: string; text: string }

export type AppState = {
  entries: FoodEntry[]
  addEntry: (entry: Omit<FoodEntry, 'id'>) => void
  removeEntry: (id: string) => void

  quests: Quest[] // every quest
  activeQuests: Quest[] // the ones the current goal mode uses
  goalMode: GoalMode
  setGoalMode: (mode: GoalMode) => void
  toggleQuest: (id: string) => void
  addQuest: (name: string, stat: Stat) => void
  removeQuest: (id: string) => void
  restorePlan: () => void

  progress: Progress
  dayType: DayType
  setDayType: (day: DayType) => void
  completeRecovery: () => void

  moment: Moment | null
  showMoment: (moment: Moment) => void
  closeMoment: () => void
  toast: string
  showToast: (message: string) => void
}

export const AppStateContext = createContext<AppState | null>(null)

export function useAppState() {
  const state = useContext(AppStateContext)
  if (!state) throw new Error('useAppState must be used inside AppStateProvider')
  return state
}
