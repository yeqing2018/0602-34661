export interface Vector2 {
  x: number
  y: number
}

export interface PlayerState {
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  angularVelocity: number
  width: number
  height: number
  isGrounded: boolean
  isJumping: boolean
  isFalling: boolean
  isCrashed: boolean
  jumpCount: number
  maxJumps: number
}

export interface SkateboardState {
  x: number
  y: number
  angle: number
  width: number
  height: number
}

export interface TerrainSegment {
  x: number
  y: number
  width: number
  height: number
  type: 'flat' | 'ramp-up' | 'ramp-down' | 'platform'
  angle?: number
}

export interface Obstacle {
  id: string
  x: number
  y: number
  width: number
  height: number
  type: 'cone' | 'barrier' | 'rock' | 'car'
  active: boolean
}

export interface Trick {
  id: string
  name: string
  score: number
  difficulty: number
  duration: number
}

export interface ActiveTrick {
  trick: Trick
  startTime: number
  progress: number
  completed: boolean
}

export interface GameState {
  status: 'idle' | 'playing' | 'paused' | 'gameover'
  score: number
  distance: number
  lives: number
  maxLives: number
  combo: number
  maxCombo: number
  speed: number
  baseSpeed: number
  maxSpeed: number
  cameraX: number
  currentTrick: ActiveTrick | null
  trickHistory: Array<{ trick: Trick; timestamp: number }>
  levelLength: number
}

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

export interface GameConfig {
  gravity: number
  jumpForce: number
  moveSpeed: number
  friction: number
  airResistance: number
  groundY: number
}
