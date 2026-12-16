import { useEffect, useRef, useState } from 'react'
import { assetUrl, evalCondition } from '../engine/conditions'
import { STAGE_H, STAGE_W } from '../engine/types'
import type { RoomId, RoomSpec, StageObject } from '../engine/types'
import { RoomObjectArt, StageDefs } from './RoomObjectArt'

const ROOM_DEFAULT_BEAM: Record<RoomId, { x: number; y: number }> = {
  'room-workshop': { x: 760, y: 490 },
  'room-ledger': { x: 760, y: 425 },
  'room-cafeteria': { x: 790, y: 380 },
  'room-attic': { x: 830, y: 500 },
}

interface RoomStageProps {
  room: RoomSpec
  objects: StageObject[]
  solvedSet: ReadonlySet<string>
  discoveredSet: ReadonlySet<string>
  highlightMode: boolean
  tensionLevel: number
  onObjectClick: (obj: StageObject) => void
}

export function RoomStage({
  room,
  objects,
  solvedSet,
  discoveredSet,
  highlightMode,
  tensionLevel,
  onObjectClick,
}: RoomStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [beam, setBeam] = useState<{ x: number; y: number }>(() => ROOM_DEFAULT_BEAM[room.id])

  useEffect(() => {
    setBeam(ROOM_DEFAULT_BEAM[room.id])
    setHoveredId(null)
  }, [room.id])

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current
    if (!svg) return
    const ctm = svg.getScreenCTM()
    if (!ctm) return
    const inv = ctm.inverse()
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const local = pt.matrixTransform(inv)
    if (Number.isFinite(local.x) && Number.isFinite(local.y)) {
      setBeam({
        x: Math.max(40, Math.min(STAGE_W - 40, local.x)),
        y: Math.max(40, Math.min(STAGE_H - 40, local.y)),
      })
    }
  }

  const ctx = { solvedIds: solvedSet, discoveredClueIds: discoveredSet }
  const hoveredObj = hoveredId ? objects.find((o) => o.id === hoveredId) ?? null : null
  const hatchCracked = room.id === 'room-cafeteria' && solvedSet.has('p6-music-cylinder')
  const beamRadius = highlightMode ? 880 : room.id === 'room-attic' ? 500 : 590

  return (
    <div className="stage-viewport">
      <svg
        ref={svgRef}
        className="room-stage-svg"
        viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`${room.name} 탐색 화면`}
        onPointerMove={handlePointerMove}
      >
        <StageDefs />
        <defs>
          <radialGradient id="beam-hole" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="1" />
            <stop offset="50%" stopColor="#000000" stopOpacity="0.93" />
            <stop offset="78%" stopColor="#000000" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="beam-warmth" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe7b3" stopOpacity="0.11" />
            <stop offset="60%" stopColor="#d6a558" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="crimson-dread" cx="50%" cy="50%" r="72%">
            <stop offset="58%" stopColor="rgba(120, 14, 12, 0)" />
            <stop offset="100%" stopColor="rgba(110, 14, 12, 0.44)" />
          </radialGradient>
          <mask id="flashlight-mask">
            <rect x={0} y={0} width={STAGE_W} height={STAGE_H} fill="#ffffff" />
            <circle cx={beam.x} cy={beam.y} r={beamRadius} fill="url(#beam-hole)" />
          </mask>
        </defs>

        {/* Layer 0: Exact 16:9 1987 Nano Banana room background — zero crop, 1:1 viewBox lock */}
        <image
          data-stage-bg="true"
          href={assetUrl(room.background)}
          x={0}
          y={0}
          width={STAGE_W}
          height={STAGE_H}
          preserveAspectRatio="none"
        />

        {/* Layer 1: Subtle humid night vignette & floating dust motes */}
        <rect
          x={0}
          y={0}
          width={STAGE_W}
          height={STAGE_H}
          fill="url(#stage-vignette)"
          pointerEvents="none"
        />

        {/* Room-specific environmental storytelling ambiance (pointerEvents none) */}
        {room.id === 'room-ledger' && (
          <g className="vent-rain" pointerEvents="none" opacity={0.45}>
            {[150, 210, 270, 330, 385].map((rx, i) => (
              <line
                key={rx}
                x1={rx}
                y1={232}
                x2={rx - 18}
                y2={318}
                stroke="#9ec2dc"
                strokeWidth={1.2}
                strokeDasharray="10 18"
                className={`rain-streak rain-streak--${(i % 3) + 1}`}
              />
            ))}
          </g>
        )}

        <g className="ambient-motes" pointerEvents="none" opacity={tensionLevel >= 2 ? 0.65 : 0.42}>
          <circle cx={310} cy={240} r={2} fill="#f2e4c2" className="mote mote--1" />
          <circle cx={650} cy={310} r={1.6} fill="#dcd3be" className="mote mote--2" />
          <circle cx={990} cy={270} r={2.2} fill="#f2e4c2" className="mote mote--3" />
          <circle cx={1230} cy={370} r={1.8} fill="#dcd3be" className="mote mote--1" />
          <circle cx={470} cy={460} r={1.6} fill="#f2e4c2" className="mote mote--2" />
          {tensionLevel >= 2 && (
            <>
              <circle cx={820} cy={190} r={2.2} fill="#e8ddc2" className="mote mote--3" />
              <circle cx={1080} cy={440} r={1.9} fill="#dfd2b4" className="mote mote--1" />
            </>
          )}
        </g>

        {/* Cascading plaster dust & eerie crimson seam once 3F ceiling hatch cracks open */}
        {hatchCracked && (
          <g className="hatch-dust-group" pointerEvents="none">
            <rect
              x={1168}
              y={104}
              width={186}
              height={16}
              fill="rgba(168, 34, 26, 0.42)"
              filter="url(#ink-glow)"
              className="hatch-glow-pulse"
            />
            {[1195, 1235, 1268, 1304, 1332].map((dx, idx) => (
              <circle
                key={dx}
                cx={dx}
                cy={124 + (idx % 2) * 18}
                r={2.2}
                fill="#e9dfc7"
                className={`hatch-dust hatch-dust--${(idx % 3) + 1}`}
              />
            ))}
          </g>
        )}

        {/* Layer 2 & 3: Grounded contact shadows + Hand-inked physical 1987 SVG objects */}
        {objects.map((obj) => {
          const isActive = evalCondition(obj.activeWhen, ctx)
          const isSolved =
            (obj.action.type === 'puzzle' && solvedSet.has(obj.action.puzzleId)) ||
            (obj.action.type === 'move' && isActive)
          const isDiscovered =
            obj.action.type === 'examine' && discoveredSet.has(obj.action.clueId)
          const isHovered = hoveredId === obj.id
          const isInteractiveLock = obj.action.type === 'puzzle' || obj.action.type === 'move'

          return (
            <g
              key={obj.id}
              data-hotspot-id={obj.id}
              data-surface={obj.surface}
              data-state={isSolved ? 'solved' : isActive ? 'active' : 'locked'}
              className={`stage-obj${isHovered ? ' stage-obj--hover' : ''}${
                !isActive ? ' stage-obj--locked' : ''
              }${isSolved ? ' stage-obj--solved' : ''}${
                highlightMode ? ' stage-obj--hint-glow' : ''
              }`}
              transform={`translate(${obj.x}, ${obj.y})`}
              role="button"
              tabIndex={0}
              aria-label={obj.label}
              onMouseEnter={() => setHoveredId(obj.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === obj.id ? null : prev))}
              onFocus={() => setHoveredId(obj.id)}
              onBlur={() => setHoveredId((prev) => (prev === obj.id ? null : prev))}
              onClick={() => onObjectClick(obj)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onObjectClick(obj)
                }
              }}
            >
              {obj.surface === 'table' && (
                <ellipse
                  cx={obj.w * 0.5}
                  cy={obj.h - 4}
                  rx={obj.w * 0.49}
                  ry={Math.max(9, obj.h * 0.11)}
                  fill="rgba(5, 6, 5, 0.72)"
                  filter="url(#soft-shadow)"
                />
              )}
              {obj.surface === 'pedestal' && (
                <ellipse
                  cx={obj.w * 0.5}
                  cy={obj.h - 8}
                  rx={obj.w * 0.46}
                  ry={17}
                  fill="rgba(5, 6, 5, 0.8)"
                  filter="url(#soft-shadow)"
                />
              )}
              {obj.surface === 'wall' && (
                <rect
                  x={5}
                  y={8}
                  width={obj.w}
                  height={obj.h}
                  rx={4}
                  fill="rgba(5, 6, 5, 0.52)"
                  filter="url(#soft-shadow)"
                />
              )}

              <rect x={-4} y={-4} width={obj.w + 8} height={obj.h + 8} rx={6} fill="transparent" />

              {(isHovered || highlightMode) && (
                <rect
                  x={-5}
                  y={-5}
                  width={obj.w + 10}
                  height={obj.h + 10}
                  rx={6}
                  fill="none"
                  stroke={isSolved ? '#6cd48c' : '#e6b85c'}
                  strokeWidth={isHovered ? 2.6 : 1.8}
                  strokeDasharray={highlightMode && !isHovered ? '8 6' : undefined}
                  opacity={isHovered ? 0.95 : 0.72}
                  filter="url(#ink-glow)"
                />
              )}

              <RoomObjectArt
                art={obj.art}
                w={obj.w}
                h={obj.h}
                active={isActive}
                solved={isSolved}
              />

              {isInteractiveLock && isActive && !isSolved && (
                <g transform={`translate(${obj.w - 15}, 15)`} pointerEvents="none">
                  <circle r={11} fill="#cfa14e" opacity={0.26} className="beacon-ring" />
                  <circle r={4.8} fill="#d9b466" stroke="#181510" strokeWidth={1.5} />
                </g>
              )}

              {obj.action.type === 'puzzle' && isSolved && (
                <g transform={`translate(${obj.w - 15}, 15)`} pointerEvents="none">
                  <circle r={10.5} fill="#182e1e" stroke="#4ea66a" strokeWidth={1.8} />
                  <path
                    d="M-4 0.5 L-1.2 3.2 L4.5 -3.2"
                    fill="none"
                    stroke="#8fd4a4"
                    strokeWidth={2.1}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              )}

              {isDiscovered && (
                <g transform={`translate(${obj.w - 13}, 13)`} pointerEvents="none">
                  <circle r={6.2} fill="#cfc2a4" stroke="#8f2920" strokeWidth={1.8} />
                  <circle r={2.3} fill="#8f2920" />
                </g>
              )}
            </g>
          )
        })}

        {/* Layer 3.5: Dynamic Hand-Held Flashlight Darkness Cone + Fluorescent Flicker / Heartbeat Dread */}
        <g pointerEvents="none">
          <rect
            x={0}
            y={0}
            width={STAGE_W}
            height={STAGE_H}
            fill="#050706"
            fillOpacity={highlightMode ? room.darkness * 0.25 : room.darkness}
            mask="url(#flashlight-mask)"
          />
          <circle cx={beam.x} cy={beam.y} r={beamRadius * 0.62} fill="url(#beam-warmth)" />
          {room.ambientMood === 'flicker' && (
            <rect
              x={0}
              y={0}
              width={STAGE_W}
              height={STAGE_H}
              fill="#030504"
              className="room-flicker-layer"
            />
          )}
          {tensionLevel >= 3 && (
            <rect
              x={0}
              y={0}
              width={STAGE_W}
              height={STAGE_H}
              fill="url(#crimson-dread)"
              className="room-heartbeat-layer"
            />
          )}
        </g>

        {/* Layer 4: Edge-clamped cream-paper evidence tag tooltip (always bright above darkness) */}
        {hoveredObj && (() => {
          const text = hoveredObj.label
          const pillW = Math.max(146, text.length * 16 + 34)
          const pillH = 32
          const rawCx = hoveredObj.x + hoveredObj.w / 2
          const cx = Math.min(STAGE_W - pillW / 2 - 18, Math.max(pillW / 2 + 18, rawCx))
          const placeBelow = hoveredObj.y < 110
          const cy = placeBelow
            ? Math.min(STAGE_H - pillH / 2 - 14, hoveredObj.y + hoveredObj.h + 24)
            : Math.max(pillH / 2 + 14, hoveredObj.y - 24)
          return (
            <g data-tooltip="true" transform={`translate(${cx}, ${cy})`} pointerEvents="none">
              <rect
                x={-pillW / 2}
                y={-pillH / 2}
                width={pillW}
                height={pillH}
                rx={3}
                fill="#f2ead7"
                stroke="#181612"
                strokeWidth={2}
              />
              <rect x={-pillW / 2 + 3} y={-pillH / 2 + 3} width={4} height={pillH - 6} fill="#a82c23" />
              <text
                x={3}
                y={5}
                textAnchor="middle"
                fill="#181612"
                fontSize={14.5}
                fontWeight={700}
                fontFamily="Pretendard, 'Noto Serif KR', sans-serif"
              >
                {text}
              </text>
            </g>
          )
        })()}
      </svg>
    </div>
  )
}
