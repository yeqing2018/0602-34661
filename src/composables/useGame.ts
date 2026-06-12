import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import type { PlayerState, GameState, TerrainSegment, Obstacle, Particle, ActiveTrick } from '@/game/types'
import { GAME_CONFIG, PLAYER_CONFIG, GAME_STATE_DEFAULTS, SCORE_CONFIG, TRICKS } from '@/game/constants'
import { createPlayer, updatePlayerPhysics, jump, moveLeft, moveRight, rotateBoard, recoverFromCrash } from '@/game/player'
import { generateTerrain, generateObstacles, getGroundYAt, getTerrainAngleAt, checkObstacleCollision } from '@/game/terrain'
import { canPerformTrick, startTrick, updateTrick, calculateTrickScore, getTrickRotation } from '@/game/tricks'
import { drawGame, type Camera } from '@/game/renderer'

export function useGame() {
  const canvasRef = ref<HTMLCanvasElement | null>(null)
  const animationFrameId = ref<number>(0)
  const lastTime = ref<number>(0)

  const player = reactive<PlayerState>(createPlayer(PLAYER_CONFIG.startX, PLAYER_CONFIG.startY))
  const gameState = reactive<GameState>({ ...GAME_STATE_DEFAULTS })
  const terrainSegments = ref<TerrainSegment[]>([])
  const obstacles = ref<Obstacle[]>([])
  const particles = ref<Particle[]>([])
  const currentTrick = ref<ActiveTrick | null>(null)

  const keys = reactive({
    left: false,
    right: false,
    up: false,
    down: false,
    space: false,
    z: false,
    x: false
  })

  const camera = reactive<Camera>({
    x: 0,
    y: 0,
    width: 800,
    height: 500
  })

  const groundY = computed(() => GAME_CONFIG.groundY)

  const isPlaying = computed(() => gameState.status === 'playing')
  const isGameOver = computed(() => gameState.status === 'gameover')
  const isPaused = computed(() => gameState.status === 'paused')

  function initGame() {
    const segments = generateTerrain(gameState.levelLength, GAME_CONFIG.groundY)
    terrainSegments.value = segments
    obstacles.value = generateObstacles(gameState.levelLength, GAME_CONFIG.groundY, segments)
    
    Object.assign(player, createPlayer(PLAYER_CONFIG.startX, PLAYER_CONFIG.startY - 50))
    Object.assign(gameState, { ...GAME_STATE_DEFAULTS })
    particles.value = []
    currentTrick.value = null
    camera.x = 0
  }

  function startGame() {
    initGame()
    gameState.status = 'playing'
    lastTime.value = performance.now()
    gameLoop()
  }

  function pauseGame() {
    if (gameState.status === 'playing') {
      gameState.status = 'paused'
      cancelAnimationFrame(animationFrameId.value)
    }
  }

  function resumeGame() {
    if (gameState.status === 'paused') {
      gameState.status = 'playing'
      lastTime.value = performance.now()
      gameLoop()
    }
  }

  function endGame() {
    gameState.status = 'gameover'
    cancelAnimationFrame(animationFrameId.value)
    
    saveScore(gameState.score, gameState.distance)
  }

  function gameLoop() {
    if (gameState.status !== 'playing') return

    const currentTime = performance.now()
    const deltaTime = (currentTime - lastTime.value) / 16.67
    lastTime.value = currentTime

    update(deltaTime, currentTime)
    render()

    animationFrameId.value = requestAnimationFrame(gameLoop)
  }

  function update(dt: number, currentTime: number) {
    handleInput()
    updatePlayer(dt)
    updateTricks(currentTime)
    updateCamera()
    updateScore()
    checkCollisions()
    updateParticles(dt)
    checkGameEnd()
  }

  function handleInput() {
    if (player.isCrashed) return

    if (keys.left) {
      Object.assign(player, moveLeft(player))
    }
    if (keys.right) {
      Object.assign(player, moveRight(player))
    }
    if (keys.z) {
      Object.assign(player, rotateBoard(player, -1))
    }
    if (keys.x) {
      Object.assign(player, rotateBoard(player, 1))
    }
  }

  function updatePlayer(dt: number) {
    if (player.isCrashed) {
      player.vx *= 0.95
      if (player.isGrounded) {
        setTimeout(() => {
          if (player.isCrashed && gameState.lives > 0) {
            Object.assign(player, recoverFromCrash(player))
          }
        }, 1000)
      }
    } else {
      player.vx += gameState.speed * 0.02 * dt
      
      if (player.vx > gameState.maxSpeed) {
        player.vx = gameState.maxSpeed
      }
    }

    const currentGroundY = getGroundYAt(player.x, terrainSegments.value, GAME_CONFIG.groundY)
    const terrainAngle = getTerrainAngleAt(player.x, terrainSegments.value)
    
    const newPlayer = updatePlayerPhysics(player, currentGroundY, dt)
    
    if (newPlayer.isGrounded && !player.isGrounded && !player.isCrashed) {
      handleLanding(terrainAngle)
    }
    
    Object.assign(player, newPlayer)
    
    if (player.isGrounded && !player.isCrashed) {
      player.angle = terrainAngle * 0.5
      spawnGroundParticles()
    }
  }

  function handleLanding(terrainAngle: number) {
    if (currentTrick.value) {
      const landingAngle = Math.abs(player.angle - terrainAngle)
      const perfectLanding = landingAngle < 0.2
      
      const { score, combo } = calculateTrickScore(currentTrick.value, gameState.combo, perfectLanding)
      
      if (score > 0) {
        gameState.score += score
        gameState.combo = combo
        if (combo > gameState.maxCombo) {
          gameState.maxCombo = combo
        }
        spawnTrickParticles(score, perfectLanding)
      }
      
      currentTrick.value = null
    } else {
      gameState.combo = 0
    }
    
    if (Math.abs(player.angle - terrainAngle) > 0.5) {
      handleCrash()
    }
  }

  function handleCrash() {
    player.isCrashed = true
    gameState.lives--
    gameState.score = Math.max(0, gameState.score - SCORE_CONFIG.crashPenalty)
    gameState.combo = 0
    currentTrick.value = null
    spawnCrashParticles()
    
    if (gameState.lives <= 0) {
      endGame()
    }
  }

  function updateTricks(currentTime: number) {
    if (currentTrick.value) {
      currentTrick.value = updateTrick(currentTrick.value, currentTime)
      
      const rotation = getTrickRotation(currentTrick.value.trick, currentTrick.value.progress)
      player.angularVelocity = rotation * 0.1
    }
  }

  function updateCamera() {
    const targetX = player.x - camera.width * 0.3
    camera.x += (targetX - camera.x) * 0.1
    
    if (camera.x < 0) camera.x = 0
    if (camera.x > gameState.levelLength - camera.width) {
      camera.x = gameState.levelLength - camera.width
    }
  }

  function updateScore() {
    gameState.distance = Math.floor(player.x / 10)
    
    if (player.isGrounded && !player.isCrashed) {
      gameState.score += Math.floor(gameState.speed * 0.1)
    }
  }

  function checkCollisions() {
    if (player.isCrashed) return
    
    const obstacle = checkObstacleCollision(
      player.x,
      player.y + player.height / 2 - 20,
      player.width,
      player.height,
      obstacles.value
    )
    
    if (obstacle && player.isGrounded) {
      handleCrash()
      obstacle.active = false
    }
  }

  function updateParticles(dt: number) {
    for (let i = particles.value.length - 1; i >= 0; i--) {
      const p = particles.value[i]
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 0.2 * dt
      p.life -= dt
      
      if (p.life <= 0) {
        particles.value.splice(i, 1)
      }
    }
  }

  function checkGameEnd() {
    if (player.x >= gameState.levelLength - 100) {
      gameState.score += SCORE_CONFIG.distanceBonus * Math.floor(gameState.distance / 100)
      endGame()
    }
  }

  function spawnGroundParticles() {
    if (Math.random() > 0.3) return
    
    for (let i = 0; i < 2; i++) {
      particles.value.push({
        x: player.x - player.width / 2 + Math.random() * player.width,
        y: player.y + player.height / 2,
        vx: -2 - Math.random() * 2,
        vy: -1 - Math.random() * 2,
        life: 20 + Math.random() * 20,
        maxLife: 40,
        color: '#FCD34D',
        size: 3 + Math.random() * 3
      })
    }
  }

  function spawnTrickParticles(score: number, perfect: boolean) {
    const count = perfect ? 20 : 10
    const color = perfect ? '#FCD34D' : '#10B981'
    
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2
      const speed = 3 + Math.random() * 3
      particles.value.push({
        x: player.x,
        y: player.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        life: 30 + Math.random() * 20,
        maxLife: 50,
        color,
        size: 4 + Math.random() * 4
      })
    }
  }

  function spawnCrashParticles() {
    for (let i = 0; i < 15; i++) {
      const angle = Math.random() * Math.PI
      const speed = 2 + Math.random() * 4
      particles.value.push({
        x: player.x,
        y: player.y + player.height / 2,
        vx: Math.cos(angle) * speed - 2,
        vy: -Math.sin(angle) * speed - 2,
        life: 30 + Math.random() * 30,
        maxLife: 60,
        color: '#EF4444',
        size: 5 + Math.random() * 5
      })
    }
  }

  function tryJump() {
    if (gameState.status !== 'playing') return
    
    if (player.isGrounded) {
      Object.assign(player, jump(player))
      
      const trick = TRICKS[0]
      if (canPerformTrick(player)) {
        currentTrick.value = startTrick(trick, performance.now())
      }
    } else if (player.jumpCount < player.maxJumps) {
      Object.assign(player, jump(player))
      
      const trick = TRICKS[Math.floor(Math.random() * 3) + 1]
      if (canPerformTrick(player)) {
        currentTrick.value = startTrick(trick, performance.now())
      }
    }
  }

  function render() {
    const canvas = canvasRef.value
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    camera.width = canvas.width
    camera.height = canvas.height
    
    drawGame(
      ctx,
      player,
      terrainSegments.value,
      obstacles.value,
      particles.value,
      camera,
      GAME_CONFIG.groundY,
      gameState.levelLength
    )
  }

  function handleKeyDown(e: KeyboardEvent) {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        keys.left = true
        break
      case 'ArrowRight':
      case 'KeyD':
        keys.right = true
        break
      case 'ArrowUp':
      case 'KeyW':
      case 'Space':
        e.preventDefault()
        if (!keys.space) {
          keys.space = true
          tryJump()
        }
        break
      case 'KeyZ':
        keys.z = true
        break
      case 'KeyX':
        keys.x = true
        break
      case 'Escape':
        if (gameState.status === 'playing') {
          pauseGame()
        } else if (gameState.status === 'paused') {
          resumeGame()
        }
        break
    }
  }

  function handleKeyUp(e: KeyboardEvent) {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        keys.left = false
        break
      case 'ArrowRight':
      case 'KeyD':
        keys.right = false
        break
      case 'ArrowUp':
      case 'KeyW':
      case 'Space':
        keys.space = false
        break
      case 'KeyZ':
        keys.z = false
        break
      case 'KeyX':
        keys.x = false
        break
    }
  }

  function setupCanvas(canvas: HTMLCanvasElement) {
    canvasRef.value = canvas
    
    const resize = () => {
      const container = canvas.parentElement
      if (container) {
        canvas.width = container.clientWidth
        canvas.height = container.clientHeight
      }
    }
    
    resize()
    window.addEventListener('resize', resize)
    
    return () => {
      window.removeEventListener('resize', resize)
    }
  }

  function saveScore(score: number, distance: number) {
    const leaderboard = getLeaderboard()
    leaderboard.push({
      id: Date.now().toString(),
      name: '玩家',
      score,
      distance,
      date: new Date().toLocaleDateString('zh-CN')
    })
    
    leaderboard.sort((a, b) => b.score - a.score)
    const top10 = leaderboard.slice(0, 10)
    
    localStorage.setItem('surf-skate-leaderboard', JSON.stringify(top10))
  }

  function getLeaderboard(): Array<{ id: string; name: string; score: number; distance: number; date: string }> {
    const data = localStorage.getItem('surf-skate-leaderboard')
    if (data) {
      try {
        return JSON.parse(data)
      } catch {
        return []
      }
    }
    return []
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown)
    window.removeEventListener('keyup', handleKeyUp)
    cancelAnimationFrame(animationFrameId.value)
  })

  return {
    canvasRef,
    player,
    gameState,
    currentTrick,
    isPlaying,
    isGameOver,
    isPaused,
    camera,
    groundY,
    startGame,
    pauseGame,
    resumeGame,
    endGame,
    setupCanvas,
    getLeaderboard,
    tryJump
  }
}
