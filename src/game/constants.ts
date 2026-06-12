import type { GameConfig, Trick } from './types'

export const GAME_CONFIG: GameConfig = {
  gravity: 0.6,
  jumpForce: -14,
  moveSpeed: 5,
  friction: 0.98,
  airResistance: 0.995,
  groundY: 400
}

export const PLAYER_CONFIG = {
  width: 40,
  height: 80,
  maxJumps: 2,
  startX: 200,
  startY: 300
}

export const SKATEBOARD_CONFIG = {
  width: 60,
  height: 12,
  wheelRadius: 6
}

export const GAME_STATE_DEFAULTS = {
  status: 'idle' as const,
  score: 0,
  distance: 0,
  lives: 3,
  maxLives: 3,
  combo: 0,
  maxCombo: 0,
  speed: 6,
  baseSpeed: 6,
  maxSpeed: 15,
  cameraX: 0,
  currentTrick: null,
  trickHistory: [],
  levelLength: 5000
}

export const TRICKS: Trick[] = [
  { id: 'ollie', name: '豚跳', score: 50, difficulty: 1, duration: 300 },
  { id: 'kickflip', name: '尖翻', score: 150, difficulty: 2, duration: 500 },
  { id: 'heelflip', name: '跟翻', score: 180, difficulty: 2, duration: 500 },
  { id: '360-flip', name: '360°转体', score: 300, difficulty: 3, duration: 800 },
  { id: '540-flip', name: '540°转体', score: 500, difficulty: 4, duration: 1200 },
  { id: 'grab', name: '抓板', score: 100, difficulty: 1, duration: 400 },
  { id: 'method', name: '方法跳', score: 200, difficulty: 2, duration: 600 }
]

export const COLORS = {
  sky: '#87CEEB',
  skyGradient: ['#87CEEB', '#E0F6FF'],
  ocean: '#0EA5E9',
  oceanDark: '#0284C7',
  sand: '#FCD34D',
  sandDark: '#F59E0B',
  road: '#4B5563',
  roadDark: '#374151',
  roadLine: '#F9FAFB',
  palm: '#059669',
  palmTrunk: '#92400E',
  sunset: '#F97316',
  sunsetLight: '#FDBA74',
  player: '#EF4444',
  playerShirt: '#3B82F6',
  skateboard: '#1F2937',
  skateboardDeck: '#F59E0B',
  wheel: '#1F2937',
  obstacle: '#EF4444',
  ramp: '#8B5CF6'
}

export const SCORE_CONFIG = {
  crashPenalty: 200,
  comboMultiplier: 0.5,
  distanceBonus: 10,
  perfectLandingBonus: 50
}
