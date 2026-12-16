// Mathematical build-time uniqueness & integrity verifier for all 8 esc_10 puzzles.
// Run via: npm run verify:puzzles

import assert from 'node:assert/strict'

const checks = []

function check(name, fn) {
  fn()
  checks.push(name)
  console.log(`  PASS  ${name}`)
}

// P1: Craft drying pendulum T = sqrt(L), beats in 12s = 12 / T
check('P1 Drying Weight Ratio (4632)', () => {
  const lengths = [9, 4, 16, 36]
  const ans = lengths.map((L) => 12 / Math.sqrt(L)).join('')
  assert.equal(ans, '4632')
})

// P2: Lathe Gear Train D(24T, R, 3) -> A(36T, mesh) -> B(18T, coaxial) -> C(12T, mesh) -> E(9T, mesh)
check('P2 Gear Train Parity (L2-L2-R3-L4)', () => {
  const dT = 24, dTurns = 3, dDir = 'R'
  const flip = (d) => (d === 'R' ? 'L' : 'R')
  const A = { dir: flip(dDir), turns: (dT * dTurns) / 36 }
  const B = { dir: A.dir, turns: A.turns }
  const C = { dir: flip(B.dir), turns: (18 * B.turns) / 12 }
  const E = { dir: flip(C.dir), turns: (12 * C.turns) / 9 }
  assert.deepEqual([A, B, C, E], [
    { dir: 'L', turns: 2 },
    { dir: 'L', turns: 2 },
    { dir: 'R', turns: 3 },
    { dir: 'L', turns: 4 },
  ])
})

// P3: Forensic Optics 5x5 mirror brute-force uniqueness over 2^7 = 128 states
check('P3 Forensic Optics 5x5 Grid (unique === 1)', () => {
  const DIRS = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] }
  const REFLECT = {
    '/': { R: 'U', U: 'R', L: 'D', D: 'L' },
    '\\': { R: 'D', D: 'R', L: 'U', U: 'L' },
  }
  const mirrors = [[2, 1], [2, 0], [4, 0], [1, 3], [1, 4], [3, 4], [3, 2]]
  const pillars = new Set(['0,0', '1,2', '3,1', '4,4'])
  const trace = (start, dir, mMap, ownGem, otherGem) => {
    let [x, y] = start, d = dir
    let hitOwn = false, hitOther = false, hitGoal = false
    const seen = new Set()
    for (let s = 0; s < 48; s++) {
      if (x < 0 || x > 4 || y < 0 || y > 4) break
      const key = `${x},${y}`
      if (pillars.has(key)) break
      if (seen.has(`${key}:${d}`)) break
      seen.add(`${key}:${d}`)
      if (key === ownGem) hitOwn = true
      if (key === otherGem) { hitOther = true; break }
      if (key === '4,2') { hitGoal = true; break }
      const m = mMap.get(key)
      if (m) d = REFLECT[m][d]
      x += DIRS[d][0]; y += DIRS[d][1]
    }
    return { hitOwn, hitOther, hitGoal }
  }
  const sols = []
  for (let mask = 0; mask < (1 << mirrors.length); mask++) {
    const mMap = new Map()
    mirrors.forEach(([x, y], i) => mMap.set(`${x},${y}`, (mask & (1 << i)) ? '\\' : '/'))
    const r = trace([0, 1], 'R', mMap, '3,0', '2,4')
    const b = trace([0, 3], 'R', mMap, '2,4', '3,0')
    if (r.hitOwn && !r.hitOther && r.hitGoal && b.hitOwn && !b.hitOther && b.hitGoal) {
      sols.push(mirrors.map((_, i) => (mask & (1 << i)) ? '\\' : '/').join(''))
    }
  }
  assert.equal(sols.length, 1)
  assert.equal(sols[0], '//\\\\\\//')
})

// P4: Architectural 3-view intersection (unconstrained 4^4 = 256 states) -> 천장다락
check('P4 Architectural 3-View (unique === 1, 천장다락)', () => {
  const sols = []
  for (let h00 = 1; h00 <= 4; h00++)
  for (let h02 = 1; h02 <= 4; h02++)
  for (let h22 = 1; h22 <= 4; h22++)
  for (let h11 = 1; h11 <= 4; h11++) {
    if (Math.max(h00, h02) === 3 && h11 === 4 && h22 === 2 && h00 === 1 && Math.max(h02, h22) === 3) {
      sols.push({ h00, h02, h22, h11 })
    }
  }
  assert.equal(sols.length, 1)
  assert.deepEqual(sols[0], { h00: 1, h02: 3, h22: 2, h11: 4 })
})

// P5: Kitchen ration hanging scale torque (9^4 = 6561 states) -> 9463
check('P5 Kitchen Ration Scale Torque (unique === 1, 9463)', () => {
  const sols = []
  for (let dia = 1; dia <= 9; dia++)
  for (let circ = 1; circ <= 9; circ++)
  for (let star = 1; star <= 9; star++)
  for (let tri = 1; tri <= 9; tri++) {
    if (1 * star !== 3 * 2) continue
    const beamC = star + 2
    if (2 * circ !== 1 * beamC) continue
    const beamB = circ + beamC
    const beamA = dia + tri
    if (2 * beamA !== 2 * beamB) continue
    if (1 * dia !== 3 * tri) continue
    sols.push(`${dia}${circ}${star}${tri}`)
  }
  assert.equal(sols.length, 1)
  assert.equal(sols[0], '9463')
})

// P6: Intercom 4-beat x 5-tone constraint (5^4 = 625 states) -> 솔-라-도-미
check('P6 Intercom Chime Signal (unique === 1, 솔-라-도-미)', () => {
  const sols = []
  for (let b0 = 0; b0 < 5; b0++)
  for (let b1 = 0; b1 < 5; b1++)
  for (let b2 = 0; b2 < 5; b2++)
  for (let b3 = 0; b3 < 5; b3++) {
    const arr = [b0, b1, b2, b3]
    if (arr.includes(1)) continue // 레 broken
    if (new Set(arr).size !== 4) continue
    const iRa = arr.indexOf(4), iDo = arr.indexOf(0), iSol = arr.indexOf(3), iMi = arr.indexOf(2)
    if (iRa === 0 || iRa === 3) continue
    if (iDo !== iRa + 1) continue
    if (iMi - iSol < 2) continue
    sols.push(arr)
  }
  assert.equal(sols.length, 1)
  assert.deepEqual(sols[0], [3, 4, 0, 2])
})

// P7: Attic 3-Ring Rotary Breaker Alignment (6^3 = 216 states) -> [2,3,3]
check('P7 Attic 3-Ring Breaker (unique === 1, [2,3,3])', () => {
  const A = [3, 5, 7, 2, 6, 4]
  const B = [2, 3, 4, 1, 6, 5]
  const C = [2, 3, 4, 6, 1, 5]
  const sols = []
  for (let r0 = 0; r0 < 6; r0++)
  for (let r1 = 0; r1 < 6; r1++)
  for (let r2 = 0; r2 < 6; r2++) {
    const s = (idx) => A[(idx - r0 + 6) % 6] + B[(idx - r1 + 6) % 6] + C[(idx - r2 + 6) % 6]
    if (s(0) === 13 && s(2) === 13 && s(4) === 13 && s(3) === 9) sols.push([r0, r1, r2])
  }
  assert.equal(sols.length, 1)
  assert.deepEqual(sols[0], [2, 3, 3])
})

// P8: 12-Sector Distress Radio Dial Meta Finale -> 구조요청
check('P8 Emergency Dial Meta Finale (구조요청)', () => {
  const dial = { 12: '침', 1: '묵', 2: '의', 3: '닫', 4: '힌', 5: '문', 6: '구', 7: '요', 8: '청', 9: '신', 10: '조', 11: '호' }
  const steps = [6, 4, 9, 13]
  let pos = 0
  const out = steps.map((delta) => {
    pos = (pos + delta) % 12
    return dial[pos === 0 ? 12 : pos]
  }).join('')
  assert.equal(out, '구조요청')
})

console.log(`\nALL ${checks.length}/8 PUZZLE PROOFS VERIFIED.`)
