import type { TerrainSegment, Obstacle } from './types'

export function generateTerrain(levelLength: number, groundY: number): TerrainSegment[] {
  const segments: TerrainSegment[] = []
  let x = 0

  while (x < levelLength) {
    const rand = Math.random()
    const segmentWidth = 200 + Math.random() * 400

    if (rand < 0.6) {
      segments.push({
        x,
        y: groundY,
        width: segmentWidth,
        height: 0,
        type: 'flat'
      })
      x += segmentWidth
    } else if (rand < 0.8) {
      const rampHeight = 60 + Math.random() * 80
      const rampWidth = 150 + Math.random() * 100
      
      segments.push({
        x,
        y: groundY,
        width: rampWidth,
        height: rampHeight,
        type: 'ramp-up',
        angle: Math.atan2(rampHeight, rampWidth)
      })
      x += rampWidth

      const platformWidth = 80 + Math.random() * 120
      segments.push({
        x,
        y: groundY - rampHeight,
        width: platformWidth,
        height: rampHeight,
        type: 'platform'
      })
      x += platformWidth

      segments.push({
        x,
        y: groundY - rampHeight,
        width: rampWidth,
        height: rampHeight,
        type: 'ramp-down',
        angle: -Math.atan2(rampHeight, rampWidth)
      })
      x += rampWidth
    } else {
      const rampHeight = 40 + Math.random() * 60
      const rampWidth = 100 + Math.random() * 80

      segments.push({
        x,
        y: groundY,
        width: rampWidth,
        height: rampHeight,
        type: 'ramp-up',
        angle: Math.atan2(rampHeight, rampWidth)
      })
      x += rampWidth

      segments.push({
        x,
        y: groundY - rampHeight,
        width: rampWidth,
        height: rampHeight,
        type: 'ramp-down',
        angle: -Math.atan2(rampHeight, rampWidth)
      })
      x += rampWidth
    }
  }

  return segments
}

export function generateObstacles(
  levelLength: number,
  groundY: number,
  segments: TerrainSegment[]
): Obstacle[] {
  const obstacles: Obstacle[] = []
  let id = 0

  for (let x = 500; x < levelLength - 200; x += 300 + Math.random() * 400) {
    const seg = getSegmentAt(x, segments)
    
    if (seg && seg.type === 'flat') {
      const obstacleTypes: Array<'cone' | 'barrier' | 'rock'> = ['cone', 'barrier', 'rock']
      const type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)]
      
      let width = 30
      let height = 40
      
      if (type === 'barrier') {
        width = 60
        height = 50
      } else if (type === 'rock') {
        width = 40
        height = 35
      }

      obstacles.push({
        id: `obstacle-${id++}`,
        x,
        y: groundY - height,
        width,
        height,
        type,
        active: true
      })
    }
  }

  return obstacles
}

export function getSegmentAt(x: number, segments: TerrainSegment[]): TerrainSegment | null {
  for (const seg of segments) {
    if (x >= seg.x && x < seg.x + seg.width) {
      return seg
    }
  }
  return null
}

export function getGroundYAt(x: number, segments: TerrainSegment[], defaultGroundY: number): number {
  const seg = getSegmentAt(x, segments)
  if (!seg) return defaultGroundY

  const localX = x - seg.x

  switch (seg.type) {
    case 'flat':
    case 'platform':
      return seg.y
    case 'ramp-up':
      const slopeUp = seg.height / seg.width
      return seg.y - localX * slopeUp
    case 'ramp-down':
      const slopeDown = seg.height / seg.width
      return seg.y + localX * slopeDown
    default:
      return defaultGroundY
  }
}

export function getTerrainAngleAt(x: number, segments: TerrainSegment[]): number {
  const seg = getSegmentAt(x, segments)
  if (!seg) return 0

  switch (seg.type) {
    case 'ramp-up':
      return seg.angle || 0
    case 'ramp-down':
      return seg.angle || 0
    default:
      return 0
  }
}

export function checkObstacleCollision(
  playerX: number,
  playerY: number,
  playerWidth: number,
  playerHeight: number,
  obstacles: Obstacle[]
): Obstacle | null {
  for (const obs of obstacles) {
    if (!obs.active) continue

    if (
      playerX + playerWidth / 2 > obs.x &&
      playerX - playerWidth / 2 < obs.x + obs.width &&
      playerY + playerHeight / 2 > obs.y &&
      playerY - playerHeight / 2 < obs.y + obs.height
    ) {
      return obs
    }
  }
  return null
}
