import { useMemo, useRef, useState } from 'react'
import { sound } from '../engine/audio'
import { traceOpticsBoard } from '../engine/optics'
import type {
  AstrolabePuzzle,
  DialPuzzle,
  GearTrainPuzzle,
  KoreanSlatePuzzle,
  MusicBoxPuzzle,
  OpticsPuzzle,
  PuzzleSpec,
} from '../engine/types'
import { ClueVisual } from './ClueVisual'
import { gearPath } from './RoomObjectArt'

interface PuzzleModalProps {
  puzzle: PuzzleSpec
  onSolve: (puzzleId: string) => void
  onUseHint: () => void
  onClose: () => void
}

function WhisperHints({
  hints,
  onUseHint,
}: {
  hints: [string, string]
  onUseHint: () => void
}) {
  const [revealed, setRevealed] = useState(0)
  const revealNext = () => {
    if (revealed >= hints.length) return
    sound.playClick(640)
    setRevealed((n) => n + 1)
    onUseHint()
  }
  return (
    <div className="whisper">
      {revealed > 0 && (
        <ol className="whisper__list">
          {hints.slice(0, revealed).map((h, i) => (
            <li key={i}>
              <em>단서 메모 {i + 1}</em>
              {h}
            </li>
          ))}
        </ol>
      )}
      {revealed < hints.length && (
        <button type="button" className="whisper__btn" onClick={revealNext}>
          {revealed === 0 ? '힌트 메모 보기 (1/2)' : '직접 힌트 보기 (2/2)'}
        </button>
      )}
    </div>
  )
}

function DialLock({ puzzle, onSolve }: { puzzle: DialPuzzle; onSolve: () => void }) {
  const [digits, setDigits] = useState<number[]>(() => Array(puzzle.digits).fill(0))
  const [shaking, setShaking] = useState(false)
  const dragRef = useRef<{ col: number; startY: number; startVal: number } | null>(null)

  const step = (col: number, delta: number) => {
    sound.playRatchet()
    setDigits((prev) => prev.map((v, i) => (i === col ? (v + delta + 10) % 10 : v)))
  }

  const submit = () => {
    if (digits.join('') === puzzle.answer) {
      onSolve()
    } else {
      sound.playError()
      setShaking(true)
      window.setTimeout(() => setShaking(false), 440)
    }
  }

  return (
    <div className="dial">
      <div className={`dial__row${shaking ? ' shake' : ''}`}>
        {digits.map((d, i) => (
          <div key={i} className="dial__col">
            <span className="dial__tag">{puzzle.slotLabels[i]}</span>
            <button
              type="button"
              className="dial__btn"
              aria-label={`${puzzle.slotLabels[i]} 감소`}
              onClick={() => step(i, -1)}
            >
              ▲
            </button>
            <div
              className="dial__window"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                dragRef.current = { col: i, startY: e.clientY, startVal: d }
              }}
              onPointerMove={(e) => {
                if (!dragRef.current || dragRef.current.col !== i) return
                const delta = Math.round((dragRef.current.startY - e.clientY) / 22)
                const next = ((dragRef.current.startVal + delta) % 10 + 10) % 10
                setDigits((prev) => (prev[i] === next ? prev : prev.map((v, idx) => (idx === i ? next : v))))
              }}
              onPointerUp={() => {
                dragRef.current = null
              }}
            >
              <span className="dial__ghost">{(d + 9) % 10}</span>
              <span className="dial__digit">{d}</span>
              <span className="dial__ghost">{(d + 1) % 10}</span>
            </div>
            <button
              type="button"
              className="dial__btn"
              aria-label={`${puzzle.slotLabels[i]} 증가`}
              onClick={() => step(i, 1)}
            >
              ▼
            </button>
          </div>
        ))}
      </div>
      <button type="button" className="btn-hw btn-hw--primary dial__lever" onClick={submit}>
        잠금 걸쇠 당기기
      </button>
    </div>
  )
}

function GearTrainLock({ puzzle, onSolve }: { puzzle: GearTrainPuzzle; onSolve: () => void }) {
  const [vals, setVals] = useState<Array<{ dir: 'R' | 'L'; turns: number }>>(() =>
    puzzle.wheels.map(() => ({ dir: 'R', turns: 1 })),
  )
  const [shaking, setShaking] = useState(false)

  const toggleDir = (idx: number) => {
    sound.playRatchet()
    setVals((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, dir: item.dir === 'R' ? 'L' : 'R' } : item)),
    )
  }

  const bumpTurns = (idx: number, delta: number) => {
    sound.playClick(540)
    setVals((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, turns: ((item.turns - 1 + delta + 6) % 6) + 1 } : item,
      ),
    )
  }

  const submit = () => {
    const ok = vals.every(
      (v, i) => v.dir === puzzle.answer[i].dir && v.turns === puzzle.answer[i].turns,
    )
    if (ok) {
      onSolve()
    } else {
      sound.playError()
      setShaking(true)
      window.setTimeout(() => setShaking(false), 440)
    }
  }

  return (
    <div className={`gear-lock${shaking ? ' shake' : ''}`}>
      <div className="gear-driver-bar">
        구동축 <strong>D ({puzzle.driverTeeth}T)</strong> : 시계방향 <strong>↻ {puzzle.driverTurns}바퀴</strong>
      </div>
      <div className="gear-lock__grid">
        {puzzle.wheels.map((w, idx) => {
          const cur = vals[idx]
          return (
            <div key={w.id} className="gear-card" data-gear-wheel={w.id}>
              <div className="gear-card__head">
                <strong>{w.label}</strong>
                <span>{w.relation}</span>
              </div>
              <svg viewBox="0 0 80 80" className="gear-card__svg">
                <g
                  className={cur.dir === 'R' ? 'spin-cw-slow' : 'spin-ccw-slow'}
                  style={{ transformOrigin: '40px 40px' }}
                >
                  <path d={gearPath(40, 40, 30, 24, 10)} fill="#b38844" stroke="#181612" strokeWidth={1.6} />
                  <circle cx={40} cy={40} r={10} fill="#1b1f1c" stroke="#e4d6b7" strokeWidth={1.5} />
                </g>
                <text x={40} y={45} textAnchor="middle" fontSize={13} fontWeight={800} fill="#f0d28b">
                  {cur.dir === 'R' ? '↻' : '↺'}
                </text>
              </svg>
              <div className="gear-card__controls">
                <button
                  type="button"
                  className="gear-btn"
                  data-gear-dir={w.id}
                  onClick={() => toggleDir(idx)}
                >
                  {cur.dir === 'R' ? '시계 ↻' : '반시계 ↺'}
                </button>
                <div className="gear-turns">
                  <button
                    type="button"
                    className="gear-step"
                    aria-label={`${w.id} 회전수 감소`}
                    onClick={() => bumpTurns(idx, -1)}
                  >
                    −
                  </button>
                  <strong data-gear-turns={w.id}>{cur.turns}바퀴</strong>
                  <button
                    type="button"
                    className="gear-step"
                    aria-label={`${w.id} 회전수 증가`}
                    onClick={() => bumpTurns(idx, 1)}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <button type="button" className="btn-hw btn-hw--primary" onClick={submit}>
        동력 레버 올리기
      </button>
    </div>
  )
}

function OpticsLock({ puzzle, onSolve }: { puzzle: OpticsPuzzle; onSolve: () => void }) {
  const [mirrors, setMirrors] = useState<Record<string, '/' | '\\'>>(() =>
    Object.fromEntries(puzzle.mirrors.map((m) => [m.id, m.initial])),
  )
  const solvedRef = useRef(false)

  const { beams, solved } = useMemo(() => traceOpticsBoard(puzzle, mirrors), [puzzle, mirrors])

  const cellSize = 64
  const pad = 38
  const boardW = puzzle.cols * cellSize + pad * 2
  const boardH = puzzle.rows * cellSize + pad * 2

  const toPx = (c: number, r: number): [number, number] => [
    pad + c * cellSize + cellSize / 2,
    pad + r * cellSize + cellSize / 2,
  ]

  const toggleMirror = (id: string) => {
    sound.playClick(720)
    const next: Record<string, '/' | '\\'> = {
      ...mirrors,
      [id]: mirrors[id] === '/' ? '\\' : '/',
    }
    setMirrors(next)
    const res = traceOpticsBoard(puzzle, next)
    if (res.solved && !solvedRef.current) {
      solvedRef.current = true
      window.setTimeout(() => onSolve(), 420)
    }
  }

  return (
    <div className="optics-lock">
      <div className="optics-status">
        {beams.map((b) => (
          <span
            key={b.color}
            className={`optics-pill optics-pill--${b.color}${b.hitOwnGem && b.hitGoal ? ' on' : ''}`}
          >
            {b.color === 'red' ? '적색 광선' : '청색 광선'}:{' '}
            {b.hitWrongGem
              ? '다른 필터에 막힘'
              : b.hitOwnGem && b.hitGoal
                ? '중앙 렌즈 도달 ✓'
                : b.hitOwnGem
                  ? '필터 통과 → 렌즈 미도달'
                  : '필터 미통과'}
          </span>
        ))}
      </div>

      <svg viewBox={`0 0 ${boardW} ${boardH}`} className="optics-svg">
        <defs>
          <filter id="beam-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x={pad - 6} y={pad - 6} width={puzzle.cols * cellSize + 12} height={puzzle.rows * cellSize + 12} rx={6} fill="#141817" stroke="#8b948a" strokeWidth={2} />

        {Array.from({ length: puzzle.rows }, (_, r) =>
          Array.from({ length: puzzle.cols }, (_, c) => (
            <rect
              key={`${c}-${r}`}
              x={pad + c * cellSize + 2}
              y={pad + r * cellSize + 2}
              width={cellSize - 4}
              height={cellSize - 4}
              rx={4}
              fill="#1c2220"
              stroke="rgba(225,216,194,0.16)"
            />
          )),
        )}

        {puzzle.pillars.map((p, i) => {
          const [cx, cy] = toPx(p.x, p.y)
          return (
            <g key={i}>
              <rect x={cx - 18} y={cy - 18} width={36} height={36} rx={4} fill="#363c3a" stroke="#7d8580" strokeWidth={1.6} />
              <line x1={cx - 10} y1={cy - 10} x2={cx + 10} y2={cy + 10} stroke="#5a615e" strokeWidth={2} />
              <line x1={cx + 10} y1={cy - 10} x2={cx - 10} y2={cy + 10} stroke="#5a615e" strokeWidth={2} />
            </g>
          )
        })}

        {puzzle.emitters.map((em) => {
          const [cx, cy] = toPx(em.x, em.y)
          return (
            <g key={em.color} transform={`translate(${cx - cellSize * 0.62}, ${cy})`}>
              <rect x={-14} y={-10} width={22} height={20} rx={3} fill="#8a7448" stroke="#181612" strokeWidth={1.4} />
              <circle cx={8} cy={0} r={5} fill={em.color === 'red' ? '#e84855' : '#3d92f2'} />
            </g>
          )
        })}

        {beams.map((b) => {
          const pts = b.points.map(([x, y]) => toPx(x, y).join(',')).join(' ')
          const stroke = b.color === 'red' ? '#ff5464' : '#4aa1ff'
          return (
            <polyline
              key={b.color}
              points={pts}
              fill="none"
              stroke={stroke}
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#beam-glow)"
              opacity={0.92}
            />
          )
        })}

        {puzzle.gems.map((g) => {
          const [cx, cy] = toPx(g.x, g.y)
          const fill = g.color === 'red' ? '#d93848' : '#2d7fe0'
          const stroke = g.color === 'red' ? '#ffc2c8' : '#badbff'
          return (
            <g key={g.label}>
              <polygon points={`${cx},${cy - 18} ${cx + 18},${cy} ${cx},${cy + 18} ${cx - 18},${cy}`} fill={fill} stroke={stroke} strokeWidth={2} />
              <text x={cx} y={cy + 29} textAnchor="middle" fontSize={10} fill={stroke} fontWeight={700}>{g.label}</text>
            </g>
          )
        })}

        {(() => {
          const [cx, cy] = toPx(puzzle.goal.x, puzzle.goal.y)
          return (
            <g>
              <circle
                cx={cx}
                cy={cy}
                r={21}
                fill={solved ? '#cf52e0' : '#242927'}
                stroke={solved ? '#ffd4ff' : '#d6b26d'}
                strokeWidth={2.5}
                filter={solved ? 'url(#beam-glow)' : undefined}
              />
              <text x={cx} y={cy + 4} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#fff">
                {solved ? '자홍' : '렌즈'}
              </text>
            </g>
          )
        })()}

        {puzzle.mirrors.map((m) => {
          const [cx, cy] = toPx(m.x, m.y)
          const state = mirrors[m.id]
          const x1 = cx - 18
          const y1 = state === '/' ? cy + 18 : cy - 18
          const x2 = cx + 18
          const y2 = state === '/' ? cy - 18 : cy + 18
          return (
            <g
              key={m.id}
              data-mirror-id={m.id}
              data-mirror-angle={state}
              role="button"
              tabIndex={0}
              aria-label={`거울 ${m.id} (${state})`}
              className="optics-mirror"
              onClick={() => toggleMirror(m.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  toggleMirror(m.id)
                }
              }}
            >
              <circle cx={cx} cy={cy} r={24} fill="rgba(235,220,185,0.08)" stroke="rgba(235,220,185,0.38)" strokeDasharray="3 3" />
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#efe5cb" strokeWidth={5.5} strokeLinecap="round" />
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#b8c9d4" strokeWidth={2} strokeLinecap="round" />
              <circle cx={cx} cy={cy} r={4} fill="#181b1a" stroke="#efe5cb" strokeWidth={1.5} />
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function KoreanSlateLock({ puzzle, onSolve }: { puzzle: KoreanSlatePuzzle; onSolve: () => void }) {
  const [typed, setTyped] = useState('')
  const [shaking, setShaking] = useState(false)

  const tiles = useMemo(() => {
    const unique = Array.from(new Set([...puzzle.answer.normalize('NFC'), ...puzzle.decoys])).slice(0, 12)
    let h = 2166136261
    for (let i = 0; i < puzzle.id.length; i++) {
      h ^= puzzle.id.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    const rnd = () => {
      h = (h + 0x6d2b79f5) | 0
      let t = Math.imul(h ^ (h >>> 15), 1 | h)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
    const arr = [...unique]
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  }, [puzzle.id, puzzle.answer, puzzle.decoys])

  const maxLen = [...puzzle.answer].length

  const pushSyl = (s: string) => {
    if ([...typed].length >= maxLen) return
    sound.playClick(600)
    setTyped((prev) => prev + s)
  }

  const submit = () => {
    if (typed.normalize('NFC') === puzzle.answer.normalize('NFC')) {
      onSolve()
    } else {
      sound.playError()
      setShaking(true)
      window.setTimeout(() => setShaking(false), 440)
    }
  }

  return (
    <div className="kslate">
      {puzzle.embeddedClueId === 'clue-leap-dial' && <ClueVisual variant="leap-dial" />}
      <div className={`kslate__entry${shaking ? ' shake' : ''}`}>
        <div className="kslate__display" aria-live="polite">
          {typed || <span className="kslate__ghost">{maxLen}글자를 차례대로 누르자</span>}
        </div>
        <button type="button" className="kslate__ctrl" onClick={() => setTyped((t) => [...t].slice(0, -1).join(''))}>
          ⌫
        </button>
        <button type="button" className="kslate__ctrl" onClick={() => setTyped('')}>
          지움
        </button>
      </div>
      <div className="kslate__grid">
        {tiles.map((syl) => (
          <button
            key={syl}
            type="button"
            className="kslate__key"
            data-syl={syl}
            onClick={() => pushSyl(syl)}
          >
            {syl}
          </button>
        ))}
      </div>
      <button type="button" className="btn-hw btn-hw--primary" onClick={submit}>
        암호 입력 확인
      </button>
    </div>
  )
}

function MusicBoxLock({ puzzle, onSolve }: { puzzle: MusicBoxPuzzle; onSolve: () => void }) {
  const [pins, setPins] = useState<Array<number | null>>([null, null, null, null])
  const [playingBeat, setPlayingBeat] = useState<number | null>(null)
  const [shaking, setShaking] = useState(false)

  const togglePin = (beat: number, noteIdx: number) => {
    if (noteIdx === puzzle.brokenIndex) {
      sound.playError()
      return
    }
    sound.playCelestaNote(puzzle.freqs[noteIdx])
    setPins((prev) => prev.map((v, i) => (i === beat ? (v === noteIdx ? null : noteIdx) : v)))
  }

  const playAndCheck = () => {
    if (pins.some((p) => p === null)) {
      sound.playError()
      setShaking(true)
      window.setTimeout(() => setShaking(false), 440)
      return
    }
    pins.forEach((noteIdx, beat) => {
      window.setTimeout(() => {
        setPlayingBeat(beat)
        if (noteIdx !== null) sound.playCelestaNote(puzzle.freqs[noteIdx])
      }, beat * 240)
    })
    window.setTimeout(() => {
      setPlayingBeat(null)
      const ok = pins.every((v, i) => v === puzzle.answer[i])
      if (ok) {
        onSolve()
      } else {
        sound.playError()
        setShaking(true)
        window.setTimeout(() => setShaking(false), 440)
      }
    }, 1020)
  }

  return (
    <div className={`music-lock${shaking ? ' shake' : ''}`}>
      <div className="music-grid">
        <div className="music-corner">음계 \ 박자</div>
        {[1, 2, 3, 4].map((b) => (
          <div key={b} className={`music-col-head${playingBeat === b - 1 ? ' active' : ''}`}>
            {b}박
          </div>
        ))}
        {puzzle.notes.map((note, noteIdx) => {
          const broken = noteIdx === puzzle.brokenIndex
          return (
            <div key={note} className="music-row">
              <div className={`music-note-label${broken ? ' broken' : ''}`}>
                {note} {broken ? '(고장)' : ''}
              </div>
              {[0, 1, 2, 3].map((beat) => {
                const on = pins[beat] === noteIdx
                return (
                  <button
                    key={beat}
                    type="button"
                    disabled={broken}
                    data-music-pin={`${beat}-${noteIdx}`}
                    className={`music-cell${on ? ' on' : ''}${broken ? ' broken' : ''}${
                      playingBeat === beat && on ? ' ringing' : ''
                    }`}
                    aria-label={`${beat + 1}박 ${note}`}
                    onClick={() => togglePin(beat, noteIdx)}
                  >
                    {broken ? '×' : on ? '●' : '·'}
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>
      <button type="button" className="btn-hw btn-hw--primary" onClick={playAndCheck}>
        차임벨 호출 울리기
      </button>
    </div>
  )
}

function AstrolabeLock({ puzzle, onSolve }: { puzzle: AstrolabePuzzle; onSolve: () => void }) {
  const [rotations, setRotations] = useState<[number, number, number]>([0, 0, 0])
  const solvedRef = useRef(false)

  const sums = useMemo(
    () =>
      puzzle.targets.map((t) => {
        const v0 = puzzle.rings[0][(t.sector - rotations[0] + 6) % 6]
        const v1 = puzzle.rings[1][(t.sector - rotations[1] + 6) % 6]
        const v2 = puzzle.rings[2][(t.sector - rotations[2] + 6) % 6]
        return { ...t, sum: v0 + v1 + v2, ok: v0 + v1 + v2 === t.target }
      }),
    [puzzle, rotations],
  )

  const rotateRing = (ringIdx: 0 | 1 | 2, delta: number) => {
    sound.playRatchet()
    const next: [number, number, number] = [...rotations] as [number, number, number]
    next[ringIdx] = (next[ringIdx] + delta + 6) % 6
    setRotations(next)

    const allOk = puzzle.targets.every((t) => {
      const s =
        puzzle.rings[0][(t.sector - next[0] + 6) % 6] +
        puzzle.rings[1][(t.sector - next[1] + 6) % 6] +
        puzzle.rings[2][(t.sector - next[2] + 6) % 6]
      return s === t.target
    })
    if (allOk && !solvedRef.current) {
      solvedRef.current = true
      window.setTimeout(() => onSolve(), 420)
    }
  }

  const radii = [122, 86, 52]
  const ringColors = ['#d8a650', '#8bbca5', '#db6e62']

  return (
    <div className="astro-lock">
      <div className="astro-gauges">
        {sums.map((g) => (
          <div key={g.clockLabel} className={`astro-gauge${g.ok ? ' ok' : ''}`}>
            <span>{g.clockLabel} 단자</span>
            <strong>
              {g.sum} / {g.target}A
            </strong>
          </div>
        ))}
      </div>

      <svg viewBox="0 0 320 320" className="astro-svg">
        <circle cx={160} cy={160} r={146} fill="#141816" stroke="#858c82" strokeWidth={2.4} />
        {puzzle.targets.map((t) => {
          const deg = t.sector * 60
          const hit = sums.find((s) => s.sector === t.sector)?.ok
          return (
            <g key={t.sector} transform={`rotate(${deg} 160 160)`}>
              <rect
                x={145}
                y={18}
                width={30}
                height={128}
                rx={6}
                fill={hit ? 'rgba(92,199,124,0.22)' : 'rgba(216,166,80,0.1)'}
                stroke={hit ? '#6cd48c' : 'rgba(216,166,80,0.48)'}
                strokeWidth={1.6}
              />
            </g>
          )
        })}

        {([0, 1, 2] as const).map((rIdx) => {
          const r = radii[rIdx]
          return (
            <g key={rIdx}>
              <circle cx={160} cy={160} r={r} fill="none" stroke={ringColors[rIdx]} strokeWidth={2.4} opacity={0.8} />
              {puzzle.rings[rIdx].map((val, origIdx) => {
                const sector = (origIdx + rotations[rIdx]) % 6
                const ang = (sector * 60 - 90) * (Math.PI / 180)
                const x = 160 + Math.cos(ang) * r
                const y = 160 + Math.sin(ang) * r
                return (
                  <g key={origIdx} transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
                    <circle r={13} fill="#efe5cb" stroke={ringColors[rIdx]} strokeWidth={2} />
                    <text
                      x={0}
                      y={4.5}
                      textAnchor="middle"
                      fontSize={13}
                      fontWeight={800}
                      fill="#181612"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {val}
                    </text>
                  </g>
                )
              })}
            </g>
          )
        })}
        <circle cx={160} cy={160} r={18} fill="#7d251e" stroke="#e4d6b7" strokeWidth={2} />
        <text x={160} y={164} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#fff">13A</text>
      </svg>

      <div className="astro-controls">
        {([0, 1, 2] as const).map((rIdx) => (
          <div key={rIdx} className="astro-ctrl-row">
            <span style={{ color: ringColors[rIdx] }}>{puzzle.ringNames[rIdx]}</span>
            <div className="astro-ctrl-btns">
              <button
                type="button"
                className="gear-step"
                data-astro-ring={`${rIdx}-ccw`}
                onClick={() => rotateRing(rIdx, -1)}
              >
                ↺
              </button>
              <button
                type="button"
                className="gear-step"
                data-astro-ring={`${rIdx}-cw`}
                onClick={() => rotateRing(rIdx, 1)}
              >
                ↻
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function PuzzleModal({ puzzle, onSolve, onUseHint, onClose }: PuzzleModalProps) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="hw-modal modal--lock"
        role="dialog"
        aria-modal="true"
        aria-labelledby="puzzle-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hw-modal__bar">
          <span className="hw-modal__led" />
          <span className="hw-modal__code">LOCK UNIT · {puzzle.roomId.toUpperCase()}</span>
          <button type="button" className="hw-modal__close" aria-label="닫기" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="hw-modal__body">
          <h2 id="puzzle-modal-title" className="hw-modal__title">
            {puzzle.title}
          </h2>
          <p className="hw-modal__subtitle">{puzzle.subtitle}</p>

          {puzzle.kind === 'dial' && <DialLock puzzle={puzzle} onSolve={() => onSolve(puzzle.id)} />}
          {puzzle.kind === 'gear-train' && (
            <GearTrainLock puzzle={puzzle} onSolve={() => onSolve(puzzle.id)} />
          )}
          {puzzle.kind === 'optics' && (
            <OpticsLock puzzle={puzzle} onSolve={() => onSolve(puzzle.id)} />
          )}
          {puzzle.kind === 'korean-slate' && (
            <KoreanSlateLock puzzle={puzzle} onSolve={() => onSolve(puzzle.id)} />
          )}
          {puzzle.kind === 'music-box' && (
            <MusicBoxLock puzzle={puzzle} onSolve={() => onSolve(puzzle.id)} />
          )}
          {puzzle.kind === 'astrolabe' && (
            <AstrolabeLock puzzle={puzzle} onSolve={() => onSolve(puzzle.id)} />
          )}

          <WhisperHints hints={puzzle.hints} onUseHint={onUseHint} />
        </div>
      </div>
    </div>
  )
}
