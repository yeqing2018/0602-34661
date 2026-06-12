import type { PlayerState, SkateboardState } from './types'
import { GAME_CONFIG, PLAYER_CONFIG, SKATEBOARD_CONFIG } from './constants'

export function createPlayer(startX: number, startY: number): PlayerState {
  return {
    x: startX,
    y: startY,
    vx: 0,
    vy: 0,
    angle: 0,
    angularVelocity: 0,
    width: PLAYER_CONFIG.width,
    height: PLAYER_CONFIG.height,
    isGrounded: false,
    isJumping: false,
    isFalling: false,
    isCrashed: false,
    jumpCount: 0,
    maxJumps: PLAYER_CONFIG.maxJumps
  }
}

export function createSkateboard(player: PlayerState): SkateboardState {
  return {
    x: player.x,
    y: player.y + player.height / 2,
    angle: 0,
    width: SKATEBOARD_CONFIG.width,
    height: SKATEBOARD_CONFIG.height
  }
}

export function updatePlayerPhysics(
  player: PlayerState,
  groundY: number,
  dt: number = 1
): PlayerState {
  if (player.isCrashed) {
    return player
  }

  const newPlayer = { ...player }

  if (!newPlayer.isGrounded) {
    newPlayer.vy += GAME_CONFIG.gravity * dt
    newPlayer.vx *= Math.pow(GAME_CONFIG.airResistance, dt)
  } else {
    newPlayer.vx *= Math.pow(GAME_CONFIG.friction, dt)
  }

  newPlayer.x += newPlayer.vx * dt
  newPlayer.y += newPlayer.vy * dt

  if (!newPlayer.isGrounded) {
    newPlayer.angle += newPlayer.angularVelocity * dt
    newPlayer.angularVelocity *= 0.98
  }

  const boardBottom = newPlayer.y + newPlayer.height / 2
  if (boardBottom >= groundY && newPlayer.vy >= 0) {
    newPlayer.y = groundY - newPlayer.height / 2
    newPlayer.vy = 0
    newPlayer.isGrounded = true
    newPlayer.isJumping = false
    newPlayer.isFalling = false
    newPlayer.jumpCount = 0

    if (Math.abs(newPlayer.angle) > 0.5) {
      newPlayer.isCrashed = true
    } else {
      newPlayer.angle = 0
      newPlayer.angularVelocity = 0
    }
  } else if (boardBottom < groundY) {
    newPlayer.isGrounded = false
    if (newPlayer.vy > 0) {
      newPlayer.isFalling = true
      newPlayer.isJumping = false
    }
  }

  return newPlayer
}

export function jump(player: PlayerState): PlayerState {
  if (player.isCrashed) return player
  
  if (player.isGrounded || player.jumpCount < player.maxJumps) {
    const newPlayer = { ...player }
    newPlayer.vy = GAME_CONFIG.jumpForce
    newPlayer.isGrounded = false
    newPlayer.isJumping = true
    newPlayer.isFalling = false
    newPlayer.jumpCount++
    return newPlayer
  }
  
  return player
}

export function moveLeft(player: PlayerState): PlayerState {
  if (player.isCrashed) return player
  const newPlayer = { ...player }
  newPlayer.vx -= GAME_CONFIG.moveSpeed * 0.3
  if (newPlayer.isGrounded) {
    newPlayer.angle = -0.1
  }
  return newPlayer
}

export function moveRight(player: PlayerState): PlayerState {
  if (player.isCrashed) return player
  const newPlayer = { ...player }
  newPlayer.vx += GAME_CONFIG.moveSpeed * 0.3
  if (newPlayer.isGrounded) {
    newPlayer.angle = 0.1
  }
  return newPlayer
}

export function rotateBoard(player: PlayerState, direction: number): PlayerState {
  if (player.isGrounded || player.isCrashed) return player
  const newPlayer = { ...player }
  newPlayer.angularVelocity += direction * 0.02
  return newPlayer
}

export function resetPlayer(player: PlayerState, startX: number, startY: number): PlayerState {
  return {
    ...createPlayer(startX, startY),
    maxJumps: player.maxJumps
  }
}

export function recoverFromCrash(player: PlayerState): PlayerState {
  const newPlayer = { ...player }
  newPlayer.isCrashed = false
  newPlayer.angle = 0
  newPlayer.angularVelocity = 0
  newPlayer.vx = 0
  newPlayer.vy = 0
  return newPlayer
}
