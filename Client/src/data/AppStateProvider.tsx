import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { AppStateContext, type AppState, type Moment } from './appState.ts'
import { todayKey } from './dates.ts'
import { NUTRITION, penaltyQuest, planFor, systemQuests } from './plan.ts'
import { applyXp, CUSTOM_QUEST_XP } from './progression.ts'
import {
  SAMPLE_CUSTOM_QUESTS, SAMPLE_DONE_IDS, SAMPLE_ENTRIES, SAMPLE_PROGRESS, SAMPLE_SPLIT, SAMPLE_WEIGHT_GOAL,
  SAMPLE_YESTERDAY,
} from './sampleData.ts'
import type { GoalMode, Quest } from './types.ts'

// Holds everything in memory, so it resets on refresh.
// Connecting the backend means changing this file, not the screens.
function AppStateProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState(SAMPLE_ENTRIES)
  const [split, setSplit] = useState(SAMPLE_SPLIT)
  const [weightGoal, setWeightGoal] = useState(SAMPLE_WEIGHT_GOAL)
  const [custom, setCustom] = useState(SAMPLE_CUSTOM_QUESTS)
  // Kept apart from the quests, so removing and restoring one can't award XP twice
  const [doneIds, setDoneIds] = useState(SAMPLE_DONE_IDS)
  const [hiddenIds, setHiddenIds] = useState<string[]>([])
  const [goalMode, setGoalMode] = useState<GoalMode>('hybrid')
  const [progress, setProgress] = useState(SAMPLE_PROGRESS)
  const [moment, setMoment] = useState<Moment | null>(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const closeMoment = useCallback(() => setMoment(null), [])

  const todayPlan = planFor(split, todayKey())
  const withDone = (q: Omit<Quest, 'done'>): Quest => ({ ...q, done: doneIds.includes(q.id) })
  const fullPlan = systemQuests(todayPlan, weightGoal).map(withDone)
  const customQuests = custom.map(withDone)
  // Hybrid lets the user drop system quests. System mode always uses the full plan.
  const system = goalMode === 'hybrid' ? fullPlan.filter((q) => !hiddenIds.includes(q.id)) : fullPlan
  const missed = SAMPLE_YESTERDAY.filter((q) => !q.done).map((q) => q.name)
  const activeQuests = [
    ...(missed.length > 0 ? [withDone(penaltyQuest(missed.length))] : []),
    ...(goalMode === 'custom' ? [] : system),
    ...(goalMode === 'system' ? [] : customQuests),
  ]

  function toggleQuest(id: string) {
    const quest = activeQuests.find((q) => q.id === id)
    if (!quest) return
    const done = !quest.done
    const next = applyXp(progress, done ? quest.xp : -quest.xp)
    setDoneIds((ids) => (done ? [...ids, id] : ids.filter((other) => other !== id)))
    setProgress(next)
    if (!done) return
    if (quest.source === 'penalty') {
      setMoment({ kicker: 'Penalty cleared', title: 'Streak saved', text: `You are still at ${progress.streak} days.` })
    } else if (next.level > progress.level) {
      setMoment({ kicker: 'Level up', title: `Level ${next.level}`, text: 'Your consistency is paying off.' })
    } else {
      setMoment({ kicker: 'Quest complete', title: `+${quest.xp} XP`, text: `${quest.name} · builds ${quest.stat}` })
    }
  }

  const value: AppState = {
    entries,
    addEntry: (entry) => setEntries((list) => [...list, { ...entry, id: crypto.randomUUID() }]),
    removeEntry: (id) => setEntries((list) => list.filter((e) => e.id !== id)),
    split,
    setSplit,
    weightGoal,
    setWeightGoal,
    goals: NUTRITION[weightGoal],
    todayPlan,
    activeQuests,
    systemQuests: system,
    customQuests,
    missed,
    hiddenCount: hiddenIds.length,
    goalMode,
    setGoalMode,
    toggleQuest,
    addQuest: (name, stat) =>
      setCustom((list) => [...list, { id: crypto.randomUUID(), name, stat, source: 'custom', xp: CUSTOM_QUEST_XP }]),
    removeQuest: (id) => {
      if (custom.some((q) => q.id === id)) setCustom((list) => list.filter((q) => q.id !== id))
      else setHiddenIds((ids) => [...ids, id])
    },
    restorePlan: () => {
      setHiddenIds([])
      setToast('System quests restored')
    },
    progress,
    moment,
    showMoment: setMoment,
    closeMoment,
    toast,
    showToast: setToast,
  }

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export default AppStateProvider
