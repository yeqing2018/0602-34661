import type { PlayerState, TerrainSegment, Obstacle, Particle } from './types'
import { COLORS, SKATEBOARD_CONFIG } from './constants'

export interface Camera {
  x: number
  y: number
  width: number
  height: number
}

export function drawGame(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  segments: TerrainSegment[],
  obstacles: Obstacle[],
  particles: Particle[],
  camera: Camera,
  groundY: number,
  levelLength: number
): void {
  const { width, height } = ctx.canvas
  
  ctx.clearRect(0, 0, width, height)
  
  drawSky(ctx, camera, width, height)
  drawClouds(ctx, camera, width, height)
  drawOcean(ctx, camera, width, height, groundY)
  drawBackgroundPalmTrees(ctx, camera, width, groundY)
  drawGround(ctx, segments, camera, groundY, width, height)
  drawRoad(ctx, segments, camera, groundY, width)
  drawObstacles(ctx, obstacles, camera)
  drawParticles(ctx, particles, camera)
  drawPlayer(ctx, player, camera)
  drawFinishLine(ctx, camera, levelLength, groundY, height)
}

function drawSky(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  width: number,
  height: number
): void {
  const gradient = ctx.createLinearGradient(0, 0, 0, height * 0.7)
  gradient.addColorStop(0, '#60A5FA')
  gradient.addColorStop(0.5, '#93C5FD')
  gradient.addColorStop(1, '#BFDBFE')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
  
  const sunX = width * 0.8 - camera.x * 0.05
  const sunY = height * 0.15
  const sunGradient = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 80)
  sunGradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)')
  sunGradient.addColorStop(0.5, 'rgba(253, 224, 71, 0.4)')
  sunGradient.addColorStop(1, 'rgba(251, 191, 36, 0)')
  ctx.fillStyle = sunGradient
  ctx.beginPath()
  ctx.arc(sunX, sunY, 80, 0, Math.PI * 2)
  ctx.fill()
  
  ctx.fillStyle = '#FDE68A'
  ctx.beginPath()
  ctx.arc(sunX, sunY, 30, 0, Math.PI * 2)
  ctx.fill()
}

function drawClouds(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  width: number,
  height: number
): void {
  const cloudPositions = [
    { x: 100, y: 60, scale: 1 },
    { x: 300, y: 100, scale: 0.8 },
    { x: 500, y: 40, scale: 1.2 },
    { x: 700, y: 80, scale: 0.9 },
    { x: 900, y: 50, scale: 1.1 }
  ]
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
  
  for (const cloud of cloudPositions) {
    const parallaxX = (cloud.x - camera.x * 0.1) % (width + 200) - 100
    const cx = parallaxX < -100 ? parallaxX + width + 200 : parallaxX
    const cy = cloud.y
    const s = cloud.scale
    
    ctx.beginPath()
    ctx.arc(cx, cy, 25 * s, 0, Math.PI * 2)
    ctx.arc(cx + 25 * s, cy - 10 * s, 30 * s, 0, Math.PI * 2)
    ctx.arc(cx + 55 * s, cy, 25 * s, 0, Math.PI * 2)
    ctx.arc(cx + 30 * s, cy + 10 * s, 20 * s, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawOcean(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  width: number,
  height: number,
  groundY: number
): void {
  const oceanY = groundY - 60
  const parallaxOffset = camera.x * 0.2
  
  const oceanGradient = ctx.createLinearGradient(0, oceanY, 0, groundY)
  oceanGradient.addColorStop(0, '#0EA5E9')
  oceanGradient.addColorStop(1, '#0369A1')
  ctx.fillStyle = oceanGradient
  ctx.fillRect(0, oceanY, width, groundY - oceanY)
  
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
  ctx.lineWidth = 2
  for (let i = 0; i < 5; i++) {
    const waveY = oceanY + 10 + i * 12
    ctx.beginPath()
    for (let x = 0; x < width; x += 10) {
      const waveOffset = Math.sin((x + parallaxOffset + i * 50) * 0.02) * 3
      if (x === 0) {
        ctx.moveTo(x, waveY + waveOffset)
      } else {
        ctx.lineTo(x, waveY + waveOffset)
      }
    }
    ctx.stroke()
  }
}

function drawBackgroundPalmTrees(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  width: number,
  groundY: number
): void {
  const palmPositions = [150, 400, 650, 900, 1150, 1400]
  const parallax = camera.x * 0.3
  
  for (let i = 0; i < palmPositions.length; i++) {
    let px = palmPositions[i] - parallax
    while (px < -100) px += 1600
    while (px > width + 100) px -= 1600
    
    const treeHeight = 120 + (i % 3) * 30
    const treeY = groundY - 50
    
    ctx.fillStyle = '#92400E'
    ctx.fillRect(px - 6, treeY - treeHeight, 12, treeHeight)
    
    ctx.fillStyle = '#059669'
    for (let j = 0; j < 6; j++) {
      const angle = (j / 6) * Math.PI * 2
      const leafLength = 50 + Math.random() * 20
      const leafX = px + Math.cos(angle) * leafLength * 0.3
      const leafY = treeY - treeHeight + Math.sin(angle) * 15
      
      ctx.save()
      ctx.translate(px, treeY - treeHeight)
      ctx.rotate(angle)
      ctx.beginPath()
      ctx.ellipse(leafLength * 0.5, 0, leafLength * 0.5, 8, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }
}

function drawGround(
  ctx: CanvasRenderingContext2D,
  segments: TerrainSegment[],
  camera: Camera,
  groundY: number,
  width: number,
  height: number
): void {
  const sandGradient = ctx.createLinearGradient(0, groundY - 10, 0, groundY + 30)
  sandGradient.addColorStop(0, '#FDE68A')
  sandGradient.addColorStop(1, '#D97706')
  ctx.fillStyle = sandGradient
  ctx.fillRect(0, groundY - 10, width, height - groundY + 10)
}

function drawRoad(
  ctx: CanvasRenderingContext2D,
  segments: TerrainSegment[],
  camera: Camera,
  groundY: number,
  width: number
): void {
  const roadY = groundY - 5
  const roadHeight = 40
  
  ctx.fillStyle = '#4B5563'
  ctx.fillRect(0, roadY, width, roadHeight)
  
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)'
  ctx.lineWidth = 3
  ctx.setLineDash([30, 20])
  ctx.beginPath()
  ctx.moveTo(0, roadY + roadHeight / 2)
  ctx.lineTo(width, roadY + roadHeight / 2)
  ctx.stroke()
  ctx.setLineDash([])
  
  ctx.strokeStyle = '#FCD34D'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(0, roadY + 2)
  ctx.lineTo(width, roadY + 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(0, roadY + roadHeight - 2)
  ctx.lineTo(width, roadY + roadHeight - 2)
  ctx.stroke()
  
  for (const seg of segments) {
    const screenX = seg.x - camera.x
    
    if (screenX + seg.width < -100 || screenX > width + 100) continue
    
    if (seg.type === 'ramp-up' || seg.type === 'ramp-down') {
      const rampColor = '#8B5CF6'
      ctx.fillStyle = rampColor
      ctx.beginPath()
      
      if (seg.type === 'ramp-up') {
        ctx.moveTo(screenX, groundY)
        ctx.lineTo(screenX + seg.width, seg.y)
        ctx.lineTo(screenX + seg.width, groundY)
      } else {
        ctx.moveTo(screenX, seg.y)
        ctx.lineTo(screenX + seg.width, groundY)
        ctx.lineTo(screenX, groundY)
      }
      ctx.closePath()
      ctx.fill()
      
      ctx.strokeStyle = '#7C3AED'
      ctx.lineWidth = 3
      ctx.stroke()
    }
    
    if (seg.type === 'platform') {
      ctx.fillStyle = '#8B5CF6'
      ctx.fillRect(screenX, seg.y, seg.width, groundY - seg.y)
      
      ctx.strokeStyle = '#7C3AED'
      ctx.lineWidth = 3
      ctx.strokeRect(screenX, seg.y, seg.width, groundY - seg.y)
    }
  }
}

function drawObstacles(
  ctx: CanvasRenderingContext2D,
  obstacles: Obstacle[],
  camera: Camera
): void {
  for (const obs of obstacles) {
    if (!obs.active) continue
    
    const screenX = obs.x - camera.x
    
    if (screenX + obs.width < -50 || screenX > ctx.canvas.width + 50) continue
    
    switch (obs.type) {
      case 'cone':
        drawCone(ctx, screenX, obs.y, obs.width, obs.height)
        break
      case 'barrier':
        drawBarrier(ctx, screenX, obs.y, obs.width, obs.height)
        break
      case 'rock':
        drawRock(ctx, screenX, obs.y, obs.width, obs.height)
        break
    }
  }
}

function drawCone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number
): void {
  ctx.fillStyle = '#F97316'
  ctx.beginPath()
  ctx.moveTo(x + width / 2, y)
  ctx.lineTo(x + width, y + height)
  ctx.lineTo(x, y + height)
  ctx.closePath()
  ctx.fill()
  
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(x + width * 0.2, y + height * 0.4, width * 0.6, height * 0.12)
  ctx.fillRect(x + width * 0.25, y + height * 0.65, width * 0.5, height * 0.1)
  
  ctx.fillStyle = '#1F2937'
  ctx.fillRect(x - 5, y + height - 5, width + 10, 8)
}

function drawBarrier(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number
): void {
  ctx.fillStyle = '#EF4444'
  ctx.fillRect(x, y, width, height)
  
  ctx.fillStyle = '#FFFFFF'
  const stripeWidth = 10
  for (let i = 0; i < width; i += stripeWidth * 2) {
    ctx.beginPath()
    ctx.moveTo(x + i, y)
    ctx.lineTo(x + i + stripeWidth, y)
    ctx.lineTo(x + i + stripeWidth * 0.5, y + height)
    ctx.lineTo(x + i - stripeWidth * 0.5, y + height)
    ctx.closePath()
    ctx.fill()
  }
  
  ctx.fillStyle = '#374151'
  ctx.fillRect(x - 5, y + height - 8, width + 10, 10)
}

function drawRock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number
): void {
  ctx.fillStyle = '#6B7280'
  ctx.beginPath()
  ctx.moveTo(x + width * 0.1, y + height)
  ctx.lineTo(x, y + height * 0.6)
  ctx.lineTo(x + width * 0.2, y + height * 0.2)
  ctx.lineTo(x + width * 0.5, y)
  ctx.lineTo(x + width * 0.8, y + height * 0.15)
  ctx.lineTo(x + width, y + height * 0.5)
  ctx.lineTo(x + width * 0.9, y + height)
  ctx.closePath()
  ctx.fill()
  
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.beginPath()
  ctx.moveTo(x + width * 0.3, y + height * 0.3)
  ctx.lineTo(x + width * 0.5, y + height * 0.1)
  ctx.lineTo(x + width * 0.6, y + height * 0.35)
  ctx.closePath()
  ctx.fill()
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  camera: Camera
): void {
  const screenX = player.x - camera.x
  const screenY = player.y
  
  ctx.save()
  ctx.translate(screenX, screenY)
  ctx.rotate(player.angle)
  
  const skateY = player.height / 2 - 5
  ctx.fillStyle = '#F59E0B'
  ctx.beginPath()
  ctx.roundRect(-SKATEBOARD_CONFIG.width / 2, skateY, SKATEBOARD_CONFIG.width, SKATEBOARD_CONFIG.height, 4)
  ctx.fill()
  
  ctx.fillStyle = '#D97706'
  ctx.fillRect(-SKATEBOARD_CONFIG.width / 2 + 5, skateY + 2, SKATEBOARD_CONFIG.width - 10, 3)
  
  ctx.fillStyle = '#1F2937'
  const wheelRadius = SKATEBOARD_CONFIG.wheelRadius
  ctx.beginPath()
  ctx.arc(-SKATEBOARD_CONFIG.width / 2 + 10, skateY + SKATEBOARD_CONFIG.height, wheelRadius, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(SKATEBOARD_CONFIG.width / 2 - 10, skateY + SKATEBOARD_CONFIG.height, wheelRadius, 0, Math.PI * 2)
  ctx.fill()
  
  const bodyY = -player.height / 2 + 25
  ctx.fillStyle = '#3B82F6'
  ctx.beginPath()
  ctx.roundRect(-15, bodyY, 30, 40, 6)
  ctx.fill()
  
  ctx.fillStyle = '#FCD34D'
  ctx.beginPath()
  ctx.arc(0, bodyY - 15, 18, 0, Math.PI * 2)
  ctx.fill()
  
  ctx.fillStyle = '#EF4444'
  ctx.beginPath()
  ctx.ellipse(0, bodyY - 28, 22, 8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillRect(-10, bodyY - 38, 20, 12)
  
  ctx.fillStyle = '#1F2937'
  ctx.beginPath()
  ctx.arc(-6, bodyY - 15, 3, 0, Math.PI * 2)
  ctx.arc(6, bodyY - 15, 3, 0, Math.PI * 2)
  ctx.fill()
  
  ctx.strokeStyle = '#1F2937'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(0, bodyY - 8, 6, 0.1 * Math.PI, 0.9 * Math.PI)
  ctx.stroke()
  
  ctx.fillStyle = '#1E40AF'
  ctx.fillRect(-12, bodyY + 40, 10, 25)
  ctx.fillRect(2, bodyY + 40, 10, 25)
  
  ctx.fillStyle = '#F59E0B'
  ctx.fillRect(-14, bodyY + 62, 14, 8)
  ctx.fillRect(0, bodyY + 62, 14, 8)
  
  if (player.isCrashed) {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.3)'
    ctx.beginPath()
    ctx.arc(0, 0, 50, 0, Math.PI * 2)
    ctx.fill()
  }
  
  ctx.restore()
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  camera: Camera
): void {
  for (const p of particles) {
    const alpha = p.life / p.maxLife
    ctx.fillStyle = p.color
    ctx.globalAlpha = alpha
    ctx.beginPath()
    ctx.arc(p.x - camera.x, p.y, p.size * alpha, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function drawFinishLine(
  ctx: CanvasRenderingContext2D,
  camera: Camera,
  levelLength: number,
  groundY: number,
  height: number
): void {
  const screenX = levelLength - camera.x
  
  if (screenX < -50 || screenX > ctx.canvas.width + 50) return
  
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(screenX - 3, 0, 6, groundY)
  
  const checkerSize = 15
  for (let y = 0; y < groundY; y += checkerSize) {
    const isEvenRow = Math.floor(y / checkerSize) % 2 === 0
    for (let x = 0; x < 30; x += checkerSize) {
      const isEvenCol = Math.floor(x / checkerSize) % 2 === 0
      if ((isEvenRow && isEvenCol) || (!isEvenRow && !isEvenCol)) {
        ctx.fillStyle = '#1F2937'
      } else {
        ctx.fillStyle = '#FFFFFF'
      }
      ctx.fillRect(screenX - 15 + x, y, checkerSize, checkerSize)
    }
  }
  
  ctx.fillStyle = '#EF4444'
  ctx.font = 'bold 24px Permanent Marker, cursive'
  ctx.textAlign = 'center'
  ctx.fillText('终点', screenX, groundY - 10)
}
