import type { Trick, ActiveTrick, PlayerState } from './types'
import { TRICKS } from './constants'

export function canPerformTrick(player: PlayerState): boolean {
  return !player.isGrounded && !player.isCrashed && player.isJumping
}

export function getAvailableTricks(player: PlayerState): Trick[] {
  if (!canPerformTrick(player)) return []
  
  const airTime = Math.abs(player.vy)
  const tricks: Trick[] = []
  
  for (const trick of TRICKS) {
    if (trick.difficulty === 1) {
      tricks.push(trick)
    } else if (trick.difficulty === 2 && airTime > 5) {
      tricks.push(trick)
    } else if (trick.difficulty === 3 && airTime > 8) {
      tricks.push(trick)
    } else if (trick.difficulty === 4 && airTime > 10) {
      tricks.push(trick)
    }
  }
  
  return tricks
}

export function startTrick(trick: Trick, currentTime: number): ActiveTrick {
  return {
    trick,
    startTime: currentTime,
    progress: 0,
    completed: false
  }
}

export function updateTrick(activeTrick: ActiveTrick, currentTime: number): ActiveTrick {
  const elapsed = currentTime - activeTrick.startTime
  const progress = Math.min(1, elapsed / activeTrick.trick.duration)
  
  return {
    ...activeTrick,
    progress,
    completed: progress >= 1
  }
}

export function calculateTrickScore(
  activeTrick: ActiveTrick,
  combo: number,
  perfectLanding: boolean
): { score: number; combo: number } {
  if (!activeTrick.completed) {
    return { score: 0, combo: 0 }
  }

  let score = activeTrick.trick.score
  const newCombo = combo + 1
  const comboMultiplier = 1 + (newCombo - 1) * 0.2
  
  score *= comboMultiplier
  
  if (perfectLanding) {
    score *= 1.5
  }

  return {
    score: Math.floor(score),
    combo: newCombo
  }
}

export function getTrickById(id: string): Trick | undefined {
  return TRICKS.find(t => t.id === id)
}

export function getTrickRotation(trick: Trick, progress: number): number {
  switch (trick.id) {
    case 'kickflip':
    case 'heelflip':
      return Math.PI * 2 * progress
    case '360-flip':
      return Math.PI * 2 * progress
    case '540-flip':
      return Math.PI * 3 * progress
    default:
      return 0
  }
}
