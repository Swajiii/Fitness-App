import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { AppStateContext, type AppState, type Moment } from './appState.ts'
import { applyXp, CUSTOM_QUEST_XP, SYSTEM_PLAN } from './progression.ts'
import { SAMPLE_ENTRIES, SAMPLE_PROGRESS, SAMPLE_QUESTS } from './sampleData.ts'
import type { DayType, GoalMode, Quest } from './types.ts'

// Holds everything in memory, so it resets on refresh.
// Connecting the backend means changing this file, not the screens.
function AppStateProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState(SAMPLE_ENTRIES)
  const [quests, setQuests] = useState(SAMPLE_QUESTS)
  const [goalMode, setGoalMode] = useState<GoalMode>('hybrid')
  const [progress, setProgress] = useState(SAMPLE_PROGRESS)
  const [dayType, setDayType] = useState<DayType>('train')
  const [moment, setMoment] = useState<Moment | null>(null)
  const [toast, setToast] = useState('')
  // Quests removed after being completed, so restoring them can't award XP twice
  const [removedDone, setRemovedDone] = useState<Quest[]>([])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const closeMoment = useCallback(() => setMoment(null), [])

  const activeQuests = quests.filter(
    (q) => goalMode === 'hybrid' || q.source === (goalMode === 'self' ? 'custom' : 'system'),
  )

  function toggleQuest(id: string) {
    const quest = quests.find((q) => q.id === id)
    if (!quest) return
    const done = !quest.done
    const next = applyXp(progress, done ? quest.xp : -quest.xp)
    setQuests(quests.map((q) => (q.id === id ? { ...q, done } : q)))
    setProgress(next)
    if (!done) return
    setMoment(
      next.level > progress.level
        ? { kicker: 'Level up', title: `Level ${next.level}`, text: 'Your consistency is paying off.' }
        : { kicker: 'Quest complete', title: `+${quest.xp} XP`, text: `${quest.name} · builds ${quest.stat}` },
    )
  }

  function removeQuest(id: string) {
    const quest = quests.find((q) => q.id === id)
    if (quest?.done) setRemovedDone([...removedDone, quest])
    setQuests(quests.filter((q) => q.id !== id))
  }

  function restorePlan() {
    const system = SYSTEM_PLAN.map((plan, i): Quest => {
      const known = [...quests, ...removedDone].find((q) => q.source === 'system' && q.name === plan.name)
      return known ?? { ...plan, id: `system-${i}`, source: 'system', done: false }
    })
    setQuests([...system, ...quests.filter((q) => q.source === 'custom')])
    setToast('Sample plan restored')
  }

  const value: AppState = {
    entries,
    addEntry: (entry) => setEntries((list) => [...list, { ...entry, id: crypto.randomUUID() }]),
    removeEntry: (id) => setEntries((list) => list.filter((e) => e.id !== id)),
    quests,
    activeQuests,
    goalMode,
    setGoalMode,
    toggleQuest,
    addQuest: (name, stat) =>
      setQuests((list) => [
        ...list,
        { id: crypto.randomUUID(), name, stat, source: 'custom', xp: CUSTOM_QUEST_XP, done: false },
      ]),
    removeQuest,
    restorePlan,
    progress,
    dayType,
    setDayType,
    completeRecovery: () => {
      setDayType('train')
      setMoment({ kicker: 'Recovery complete', title: 'Streak restored', text: `You are back to ${progress.streak} days.` })
    },
    moment,
    showMoment: setMoment,
    closeMoment,
    toast,
    showToast: setToast,
  }

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export default AppStateProvider
