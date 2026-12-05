import { createContext, useContext } from 'react'
import type { FoodEntry, GoalMode, Goals, Progress, Quest, Split, Stat, WeightGoal } from './types.ts'

export type Moment = { kicker: string; title: string; text: string }

export type AppState = {
  entries: FoodEntry[]
  addEntry: (entry: Omit<FoodEntry, 'id'>) => void
  removeEntry: (id: string) => void

  split: Split
  setSplit: (split: Split) => void
  weightGoal: WeightGoal
  setWeightGoal: (goal: WeightGoal) => void
  goals: Goals // nutrition targets for the weight goal
  todayPlan: string // what the split says for today

  activeQuests: Quest[] // today's quests for the current goal mode, penalty first
  systemQuests: Quest[]
  customQuests: Quest[]
  missed: string[] // quests missed yesterday
  hiddenCount: number
  goalMode: GoalMode
  setGoalMode: (mode: GoalMode) => void
  toggleQuest: (id: string) => void
  addQuest: (name: string, stat: Stat) => void
  removeQuest: (id: string) => void
  restorePlan: () => void

  progress: Progress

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
