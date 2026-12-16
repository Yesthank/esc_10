import type { OpticsPuzzle } from './types'

export type Dir = 'R' | 'L' | 'U' | 'D'

const DELTA: Record<Dir, [number, number]> = {
  R: [1, 0],
  L: [-1, 0],
  U: [0, -1],
  D: [0, 1],
}

const REFLECT: Record<'/' | '\\', Record<Dir, Dir>> = {
  '/': { R: 'U', U: 'R', L: 'D', D: 'L' },
  '\\': { R: 'D', D: 'R', L: 'U', U: 'L' },
}

export interface BeamTrace {
  color: 'red' | 'blue'
  points: Array<[number, number]>
  hitOwnGem: boolean
  hitWrongGem: boolean
  hitGoal: boolean
}

export function traceOpticsBoard(
  puzzle: OpticsPuzzle,
  mirrorStates: Record<string, '/' | '\\'>,
): { beams: BeamTrace[]; solved: boolean } {
  const pillarSet = new Set(puzzle.pillars.map((p) => `${p.x},${p.y}`))
  const mirrorByPos = new Map<string, '/' | '\\'>()
  for (const m of puzzle.mirrors) {
    mirrorByPos.set(`${m.x},${m.y}`, mirrorStates[m.id] ?? m.initial)
  }

  const beams: BeamTrace[] = puzzle.emitters.map((em) => {
    const ownGem = puzzle.gems.find((g) => g.color === em.color)
    const otherGem = puzzle.gems.find((g) => g.color !== em.color)
    const ownKey = ownGem ? `${ownGem.x},${ownGem.y}` : ''
    const otherKey = otherGem ? `${otherGem.x},${otherGem.y}` : ''
    const goalKey = `${puzzle.goal.x},${puzzle.goal.y}`

    let x = em.x
    let y = em.y
    let dir: Dir = em.dir
    // Start point just outside the board rim
    const [dx0, dy0] = DELTA[dir]
    const points: Array<[number, number]> = [[x - dx0 * 0.52, y - dy0 * 0.52]]
    const seen = new Set<string>()
    let hitOwnGem = false
    let hitWrongGem = false
    let hitGoal = false

    for (let step = 0; step < 48; step++) {
      if (x < 0 || x >= puzzle.cols || y < 0 || y >= puzzle.rows) {
        const [dx, dy] = DELTA[dir]
        points.push([x - dx * 0.48, y - dy * 0.48])
        break
      }
      const key = `${x},${y}`
      if (pillarSet.has(key)) {
        const [dx, dy] = DELTA[dir]
        points.push([x - dx * 0.32, y - dy * 0.32])
        break
      }
      const stateKey = `${key}:${dir}`
      if (seen.has(stateKey)) break
      seen.add(stateKey)

      points.push([x, y])

      if (key === ownKey) hitOwnGem = true
      if (key === otherKey) {
        hitWrongGem = true
        break
      }
      if (key === goalKey) {
        hitGoal = true
        break
      }

      const mirror = mirrorByPos.get(key)
      if (mirror) {
        dir = REFLECT[mirror][dir]
      }
      const [dx, dy] = DELTA[dir]
      x += dx
      y += dy
    }

    return { color: em.color, points, hitOwnGem, hitWrongGem, hitGoal }
  })

  const solved = beams.every((b) => b.hitOwnGem && !b.hitWrongGem && b.hitGoal)
  return { beams, solved }
}
