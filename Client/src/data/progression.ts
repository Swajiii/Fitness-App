// Placeholder progression rules. Tune the numbers here.
import type { Progress, Quest } from './types.ts'

export const CUSTOM_QUEST_XP = 30

const RANKS = [
  { rank: 'E', minLevel: 1 },
  { rank: 'D', minLevel: 10 },
  { rank: 'C', minLevel: 20 },
  { rank: 'B', minLevel: 35 },
  { rank: 'A', minLevel: 50 },
  { rank: 'S', minLevel: 70 },
]

export const xpForLevel = (level: number) => 400 + level * 100

export const rankFor = (level: number) =>
  RANKS.filter((r) => level >= r.minLevel).at(-1)!.rank

export const nextRank = (level: number) => RANKS.find((r) => r.minLevel > level)

// Handles gaining XP (level up) and undoing a quest (level back down)
export function applyXp(progress: Progress, amount: number): Progress {
  let { level, xp } = progress
  xp += amount
  while (xp >= xpForLevel(level)) {
    xp -= xpForLevel(level)
    level += 1
  }
  while (xp < 0 && level > 1) {
    level -= 1
    xp += xpForLevel(level)
  }
  return { ...progress, level, xp: Math.max(0, xp) }
}

// Finishing a Push Day workout completes this quest
export const PUSH_DAY_QUEST = 'Finish your Push Day workout'

// Fixed sample plan until the real generation rules are decided
export const SYSTEM_PLAN: Omit<Quest, 'id' | 'done' | 'source'>[] = [
  { name: PUSH_DAY_QUEST, stat: 'STR', xp: 60 },
  { name: 'Eat 160 g of protein', stat: 'VIT', xp: 40 },
  { name: 'Drink 3 L of water', stat: 'VIT', xp: 20 },
]
