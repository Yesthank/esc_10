import type { JSX } from 'react'
import type { ObjectArtKey } from '../engine/types'

/** Generates a crisp SVG gear polygon path centered at (cx, cy). */
export function gearPath(cx: number, cy: number, outerR: number, innerR: number, teeth: number): string {
  const pts: string[] = []
  const step = (Math.PI * 2) / teeth
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step
    const a1 = a0 + step * 0.22
    const a2 = a0 + step * 0.34
    const a3 = a0 + step * 0.66
    const a4 = a0 + step * 0.78
    pts.push(`${(cx + Math.cos(a0) * innerR).toFixed(1)},${(cy + Math.sin(a0) * innerR).toFixed(1)}`)
    pts.push(`${(cx + Math.cos(a1) * innerR).toFixed(1)},${(cy + Math.sin(a1) * innerR).toFixed(1)}`)
    pts.push(`${(cx + Math.cos(a2) * outerR).toFixed(1)},${(cy + Math.sin(a2) * outerR).toFixed(1)}`)
    pts.push(`${(cx + Math.cos(a3) * outerR).toFixed(1)},${(cy + Math.sin(a3) * outerR).toFixed(1)}`)
    pts.push(`${(cx + Math.cos(a4) * innerR).toFixed(1)},${(cy + Math.sin(a4) * innerR).toFixed(1)}`)
  }
  return `M${pts[0]} L${pts.slice(1).join(' L')} Z`
}

export function StageDefs() {
  return (
    <defs>
      <radialGradient id="stage-vignette" cx="50%" cy="48%" r="74%">
        <stop offset="56%" stopColor="rgba(10, 11, 10, 0)" />
        <stop offset="100%" stopColor="rgba(7, 8, 7, 0.58)" />
      </radialGradient>

      {/* Hand-inked organic line wobble filter — removes cold vector perfection while keeping text crisp outside */}
      <filter id="hand-ink" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="7" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.45" xChannelSelector="R" yChannelSelector="G" />
      </filter>

      {/* Graphic-novel diagonal crosshatch shadow pattern */}
      <pattern id="pat-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(34)">
        <line x1="0" y1="0" x2="0" y2="7" stroke="#120f0b" strokeWidth="1.05" strokeOpacity="0.34" />
      </pattern>

      {/* Dense double crosshatch for deep metallic & wood recesses */}
      <pattern id="pat-crosshatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <line x1="0" y1="0" x2="0" y2="6" stroke="#100d0a" strokeWidth="0.95" strokeOpacity="0.42" />
        <line x1="0" y1="0" x2="6" y2="0" stroke="#100d0a" strokeWidth="0.7" strokeOpacity="0.24" />
      </pattern>

      {/* Aged timber plank fibers */}
      <pattern id="pat-wood" width="32" height="10" patternUnits="userSpaceOnUse">
        <path d="M0,3 Q16,1.5 32,3.5 M0,7.5 Q14,9 32,7" fill="none" stroke="#1e130a" strokeWidth="0.9" strokeOpacity="0.32" />
      </pattern>

      {/* Corroded industrial steel & paint wear stipple */}
      <pattern id="pat-grime" width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="5" r="1.4" fill="#1b140d" fillOpacity="0.26" />
        <circle cx="12" cy="11" r="2.1" fill="#4f2d19" fillOpacity="0.22" />
        <circle cx="15" cy="3" r="0.9" fill="#0d0b09" fillOpacity="0.3" />
        <path d="M2,15 L8,13.5" stroke="#8b948c" strokeWidth="0.7" strokeOpacity="0.18" />
      </pattern>

      {/* Damp yellowed 1987 mimeograph paper texture */}
      <pattern id="pat-paper" width="24" height="24" patternUnits="userSpaceOnUse">
        <circle cx="6" cy="8" r="2.4" fill="#7c6c4e" fillOpacity="0.11" />
        <circle cx="19" cy="17" r="1.8" fill="#5e4f37" fillOpacity="0.12" />
        <line x1="0" y1="12" x2="24" y2="12" stroke="#6c5e46" strokeWidth="0.45" strokeOpacity="0.14" />
      </pattern>

      {/* Ambient-matched muted 1987 factory palettes (calibrated to room luminance, zero glowing whites!) */}
      <linearGradient id="steel-olive" x1="0" y1="0" x2="0.15" y2="1">
        <stop offset="0%" stopColor="#4f584d" />
        <stop offset="48%" stopColor="#353d34" />
        <stop offset="100%" stopColor="#1e231e" />
      </linearGradient>

      <linearGradient id="steel-gray" x1="0" y1="0" x2="0.1" y2="1">
        <stop offset="0%" stopColor="#5b6162" />
        <stop offset="52%" stopColor="#3c4244" />
        <stop offset="100%" stopColor="#212527" />
      </linearGradient>

      <linearGradient id="steel-enamel-red" x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stopColor="#7a2d24" />
        <stop offset="52%" stopColor="#591e18" />
        <stop offset="100%" stopColor="#34110d" />
      </linearGradient>

      <linearGradient id="iron-rust" x1="0" y1="0" x2="1" y2="0.15">
        <stop offset="0%" stopColor="#4c2e1d" />
        <stop offset="35%" stopColor="#75492b" />
        <stop offset="68%" stopColor="#51321e" />
        <stop offset="100%" stopColor="#2e1b10" />
      </linearGradient>

      <linearGradient id="brass-aged" x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stopColor="#c5a468" />
        <stop offset="52%" stopColor="#8d6a33" />
        <stop offset="100%" stopColor="#4f3715" />
      </linearGradient>

      <radialGradient id="wood-bob" cx="34%" cy="28%" r="72%">
        <stop offset="0%" stopColor="#b57a3e" />
        <stop offset="52%" stopColor="#74401c" />
        <stop offset="100%" stopColor="#331808" />
      </radialGradient>

      {/* Muted weathered newsprint/mimeograph parchment — blends naturally onto concrete/tile/plaster */}
      <linearGradient id="paper-aged" x1="0" y1="0" x2="0.95" y2="1">
        <stop offset="0%" stopColor="#d4c7a7" />
        <stop offset="55%" stopColor="#c1b28e" />
        <stop offset="100%" stopColor="#9c8c69" />
      </linearGradient>

      <linearGradient id="paper-aged-cool" x1="0" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor="#ccc4ab" />
        <stop offset="60%" stopColor="#b4ac92" />
        <stop offset="100%" stopColor="#8e8770" />
      </linearGradient>

      <linearGradient id="paper-tape" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#b9a374" stopOpacity="0.72" />
        <stop offset="50%" stopColor="#cbb789" stopOpacity="0.82" />
        <stop offset="100%" stopColor="#9f895c" stopOpacity="0.75" />
      </linearGradient>

      <linearGradient id="blueprint-1987" x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0%" stopColor="#213b54" />
        <stop offset="55%" stopColor="#182d42" />
        <stop offset="100%" stopColor="#101f30" />
      </linearGradient>

      <linearGradient id="wood-plank" x1="0" y1="0" x2="0.15" y2="1">
        <stop offset="0%" stopColor="#65462b" />
        <stop offset="50%" stopColor="#48301c" />
        <stop offset="100%" stopColor="#2a1b0f" />
      </linearGradient>

      <linearGradient id="kraft-parcel" x1="0" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stopColor="#b38e59" />
        <stop offset="58%" stopColor="#8a683a" />
        <stop offset="100%" stopColor="#5d4423" />
      </linearGradient>

      <linearGradient id="enamel-beige" x1="0" y1="0" x2="0.15" y2="1">
        <stop offset="0%" stopColor="#afa58d" />
        <stop offset="52%" stopColor="#938972" />
        <stop offset="100%" stopColor="#6a6250" />
      </linearGradient>

      <radialGradient id="amber-beam" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stopColor="#ffe19e" stopOpacity="0.84" />
        <stop offset="50%" stopColor="#c47f2e" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#140f08" stopOpacity="0" />
      </radialGradient>

      <radialGradient id="red-led" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#ff9a8c" />
        <stop offset="55%" stopColor="#c22e21" />
        <stop offset="100%" stopColor="#4f0d08" />
      </radialGradient>

      <radialGradient id="green-led" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#b5f5c6" />
        <stop offset="55%" stopColor="#2f8f4f" />
        <stop offset="100%" stopColor="#0f331b" />
      </radialGradient>

      <filter id="soft-shadow" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="5.5" />
      </filter>

      <filter id="ink-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="3" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  )
}

interface ArtProps {
  art: ObjectArtKey
  w: number
  h: number
  active: boolean
  solved: boolean
}

const INK = '#14110d'
const INK_SOFT = '#2b241c'

/** Reusable rusty bolt / rivet head */
function Rivet({ x, y, r = 2.6 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x + 0.8} cy={y + 0.9} r={r} fill="rgba(0,0,0,0.45)" />
      <circle cx={x} cy={y} r={r} fill="#6d716b" stroke={INK} strokeWidth={1} />
      <line x1={x - r * 0.6} y1={y - r * 0.3} x2={x + r * 0.6} y2={y + r * 0.3} stroke={INK} strokeWidth={0.8} />
    </g>
  )
}

export function RoomObjectArt({ art, w, h, active, solved }: ArtProps): JSX.Element {
  switch (art) {
    /* ───────────── ROOM 1: 1987 CRAFT WORKSHOP ───────────── */
    case 'pendulum-rack': {
      const items = [
        { id: 'A', x: 40, rod: 84, dur: '3s', len: '9' },
        { id: 'B', x: 88, rod: 54, dur: '2s', len: '4' },
        { id: 'C', x: 136, rod: 108, dur: '4s', len: '16' },
        { id: 'D', x: 184, rod: 142, dur: '6s', len: '36' },
      ]
      return (
        <g>
          {/* Hand-inked weathered timber shadow-box drying rack */}
          <g filter="url(#hand-ink)">
            <rect x={0} y={0} width={w} height={h} rx={2} fill="url(#wood-plank)" stroke={INK} strokeWidth={2.8} />
            <rect x={0} y={0} width={w} height={h} fill="url(#pat-wood)" />
            {/* Inner recessed back plank box */}
            <rect x={11} y={11} width={w - 22} height={h - 22} fill="#1f160f" stroke={INK} strokeWidth={1.8} />
            <rect x={11} y={11} width={w - 22} height={h - 22} fill="url(#pat-crosshatch)" opacity={0.55} />
            {/* Vertical plank seam lines inside shadow box */}
            {[64, 112, 160].map((px) => (
              <line key={px} x1={px} y1={12} x2={px} y2={h - 12} stroke="#120c07" strokeWidth={1.2} />
            ))}
            {/* Corner rusted L-brackets */}
            <path d="M2,20 L2,2 L20,2 L20,8 L8,8 L8,20 Z" fill="url(#iron-rust)" stroke={INK} strokeWidth={1.2} />
            <path d={`M${w - 2},20 L${w - 2},2 L${w - 20},2 L${w - 20},8 L${w - 8},8 L${w - 8},20 Z`} fill="url(#iron-rust)" stroke={INK} strokeWidth={1.2} />
            <path d={`M2,${h - 20} L2,${h - 2} L20,${h - 2} L20,${h - 8} L8,${h - 8} L8,${h - 20} Z`} fill="url(#iron-rust)" stroke={INK} strokeWidth={1.2} />
            <path d={`M${w - 2},${h - 20} L${w - 2},${h - 2} L${w - 20},${h - 2} L${w - 20},${h - 8} L${w - 8},${h - 8} L${w - 8},${h - 20} Z`} fill="url(#iron-rust)" stroke={INK} strokeWidth={1.2} />
            {/* Top rusted iron hanger rail */}
            <rect x={12} y={14} width={w - 24} height={17} fill="url(#steel-gray)" stroke={INK} strokeWidth={1.7} />
            <rect x={12} y={14} width={w - 24} height={17} fill="url(#pat-grime)" />
            {/* Faint horizontal length calibration scratches on back wood */}
            {[50, 86, 122, 158].map((gy) => (
              <line key={gy} x1={16} y1={gy} x2={w - 16} y2={gy} stroke="rgba(205,178,125,0.18)" strokeDasharray="3 5" />
            ))}
          </g>
          {/* Swinging hemp cords + lathe-turned lacquered wood bobs with cast back-board shadows */}
          {items.map((p) => (
            <g key={p.id}>
              <rect x={p.x - 10} y={15} width={20} height={14} fill="#c9bba0" stroke={INK} strokeWidth={1.2} />
              <text x={p.x} y={25.5} textAnchor="middle" fontSize={10.5} fontWeight={800} fill={INK} fontFamily="IBM Plex Mono, monospace">
                {p.id}
              </text>
              <g className="pendulum-swing" style={{ transformOrigin: `${p.x}px 30px`, animationDuration: p.dur }}>
                {/* Subtle cast shadow against back wood */}
                <rect x={p.x + 2.5} y={31} width={2.4} height={p.rod} fill="rgba(0,0,0,0.45)" />
                <circle cx={p.x + 4} cy={32 + p.rod} r={13} fill="rgba(0,0,0,0.48)" />
                {/* Hemp cord & iron eye-bolt (rect avoids SVG gradient line collapse) */}
                <rect x={p.x - 1.3} y={30} width={2.6} height={p.rod} fill="#b89f72" stroke={INK} strokeWidth={0.5} />
                <circle cx={p.x} cy={30} r={3.3} fill="#7d5c32" stroke={INK} strokeWidth={1.2} />
                {/* Turned lacquer wood bob */}
                <circle cx={p.x} cy={30 + p.rod} r={13.5} fill="url(#wood-bob)" stroke={INK} strokeWidth={2} />
                <path d={`M${p.x - 8},${25 + p.rod} A10,10 0 0 1 ${p.x + 6},${23 + p.rod}`} fill="none" stroke="rgba(235,198,142,0.45)" strokeWidth={1.3} />
                <circle cx={p.x} cy={30 + p.rod} r={9.5} fill="none" stroke="rgba(20,14,8,0.4)" strokeWidth={0.9} />
                <text x={p.x} y={33.8 + p.rod} textAnchor="middle" fontSize={9.8} fontWeight={800} fill="#ebdcb9" fontFamily="IBM Plex Mono, monospace">
                  {p.len}
                </text>
              </g>
            </g>
          ))}
        </g>
      )
    }

    case 'sqrt-plaque':
      // Damp, curled, yellowed 1987 mimeograph sheet taped onto cracked concrete wall
      return (
        <g>
          <g filter="url(#hand-ink)">
            {/* Subtle lifted-corner shadow */}
            <polygon points={`7,12 ${w - 1},8 ${w - 3},${h - 2} 5,${h + 1}`} fill="rgba(8,9,8,0.48)" />
            {/* Deckled aged paper with slightly curled bottom-right corner */}
            <path
              d={`M4,9 L${w - 5},5 L${w - 7},${h - 19} L${w - 19},${h - 4} L3,${h - 3} Z`}
              fill="url(#paper-aged)"
              stroke={INK}
              strokeWidth={2.2}
            />
            <path
              d={`M4,9 L${w - 5},5 L${w - 7},${h - 19} L${w - 19},${h - 4} L3,${h - 3} Z`}
              fill="url(#pat-paper)"
            />
            {/* Curled back flap at bottom right */}
            <polygon points={`${w - 7},${h - 19} ${w - 20},${h - 17} ${w - 19},${h - 4}`} fill="#8f7f5e" stroke={INK} strokeWidth={1.3} />
            {/* Damp water stain ring & edge foxing */}
            <ellipse cx={w - 34} cy={h - 30} rx={24} ry={16} fill="rgba(96, 78, 48, 0.22)" />
            <ellipse cx={26} cy={h - 24} rx={18} ry={12} fill="rgba(82, 68, 45, 0.16)" />
            <rect x={5} y={9} width={14} height={h - 14} fill="url(#pat-hatch)" opacity={0.35} />
            {/* Torn yellowed masking tape strips */}
            <polygon points="-2,18 28,2 32,12 2,27" fill="url(#paper-tape)" stroke="rgba(20,16,12,0.45)" strokeWidth={1} />
            <polygon points={`${w - 31},4 ${w - 2},16 ${w - 6},26 ${w - 35},14`} fill="url(#paper-tape)" stroke="rgba(20,16,12,0.45)" strokeWidth={1} />
            {/* Ink rule */}
            <rect x={22} y={42} width={w - 44} height={1.8} fill="#6e2920" />
          </g>
          <text x={w / 2} y={34} textAnchor="middle" fontSize={12.8} fontWeight={800} fill={INK} fontFamily="Noto Serif KR, serif">
            칠기 건조 주기표
          </text>
          <text x={w / 2} y={73} textAnchor="middle" fontSize={20.5} fontWeight={800} fill="#87241c" fontFamily="IBM Plex Mono, monospace">
            T = √L
          </text>
          <g fontSize={10.2} fontWeight={700} fill="#262018" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">
            <text x={w / 2} y={99}>L: 1 · 4 · 9 · 16 · 36</text>
            <text x={w / 2} y={117} fill="#6e2920">T: 1 · 2 · 3 · 4 · 6초</text>
          </g>
        </g>
      )

    case 'workshop-journal':
      return (
        <g>
          {/* Weathered open 1987 bound ledger resting flat in perspective on the wooden bench */}
          <g filter="url(#hand-ink)">
            {/* Dark leatherette cover & stacked page thickness */}
            <polygon points={`6,${h - 11} 22,15 ${w - 13},11 ${w - 3},${h - 8}`} fill="#3b2b1d" stroke={INK} strokeWidth={2.4} />
            <polygon points={`6,${h - 11} ${w - 3},${h - 8} ${w - 5},${h - 3} 8,${h - 5}`} fill="#7a6c54" stroke={INK} strokeWidth={1.3} />
            {/* Left & right gently arched pages */}
            <path
              d={`M13,${h - 14} L27,19 Q${w * 0.36},15 ${w / 2 + 1},20 L${w / 2 - 4},${h - 12} Q${w * 0.34},${h - 16} 13,${h - 14} Z`}
              fill="url(#paper-aged)"
              stroke={INK}
              strokeWidth={1.3}
            />
            <path
              d={`M${w / 2 + 1},20 Q${w * 0.68},13 ${w - 17},15 L${w - 8},${h - 12} Q${w * 0.66},${h - 15} ${w / 2 - 4},${h - 12} Z`}
              fill="#d5c9ab"
              stroke={INK}
              strokeWidth={1.3}
            />
            <rect x={14} y={16} width={w - 26} height={h - 28} fill="url(#pat-paper)" />
            {/* Gutter crease & crosshatch shadow along center spine */}
            <line x1={w / 2 + 1} y1={20} x2={w / 2 - 4} y2={h - 12} stroke="#2a2016" strokeWidth={2.4} />
            <polygon points={`${w / 2 - 9},20 ${w / 2 + 6},20 ${w / 2 + 1},${h - 12} ${w / 2 - 12},${h - 12}`} fill="url(#pat-hatch)" opacity={0.45} />
            {/* Ruled ink lines & smudges */}
            {[32, 45, 58, 71].map((ly) => (
              <g key={ly} opacity={0.55}>
                <line x1={29} y1={ly} x2={w / 2 - 11} y2={ly - 1} stroke={INK_SOFT} strokeWidth={1.3} />
                <line x1={w / 2 + 8} y1={ly - 1} x2={w - 20} y2={ly - 2} stroke={INK_SOFT} strokeWidth={1.1} />
              </g>
            ))}
            {/* Small smudged red approval seal on left page */}
            <circle cx={46} cy={65} r={7} fill="none" stroke="#8c2b22" strokeWidth={1.3} opacity={0.75} />
          </g>
          <text x={w * 0.72} y={46} textAnchor="middle" fontSize={10.8} fontWeight={800} fill="#8a231c" fontFamily="IBM Plex Mono, monospace">
            8/25
          </text>
          <text x={w * 0.72} y={62} textAnchor="middle" fontSize={10.2} fontWeight={800} fill="#8a231c" fontFamily="Pretendard, sans-serif">
            12초
          </text>
        </g>
      )

    case 'pendulum-safe':
      return (
        <g>
          {/* Weathered 1987 olive-drab Korean industrial steel cashbox with chipped edges & rivets */}
          <g filter="url(#hand-ink)">
            {/* Top angled lid with paint edge wear */}
            <polygon points={`14,20 ${w - 14},20 ${w - 2},38 2,38`} fill="#545e53" stroke={INK} strokeWidth={2.4} />
            <polygon points={`14,20 ${w - 14},20 ${w - 2},38 2,38`} fill="url(#pat-grime)" />
            {/* Main box body */}
            <rect x={2} y={38} width={w - 4} height={h - 46} rx={2} fill="url(#steel-olive)" stroke={INK} strokeWidth={2.7} />
            <rect x={2} y={38} width={w - 4} height={h - 46} fill="url(#pat-grime)" />
            {/* Crosshatch shadow along lower third & right flank */}
            <rect x={4} y={h - 32} width={w - 8} height={22} fill="url(#pat-crosshatch)" opacity={0.55} />
            <rect x={w - 20} y={40} width={16} height={h - 50} fill="url(#pat-hatch)" opacity={0.45} />
            {/* Lid seam lip & chipped metallic highlight */}
            <rect x={3} y={38} width={w - 6} height={4} fill="#181c18" />
            <line x1={18} y1={22} x2={w - 30} y2={22} stroke="rgba(218,225,212,0.28)" strokeWidth={1.2} />
            {/* Heavy bent iron carry handle */}
            <path d={`M${w / 2 - 24},25 L${w / 2 - 18},10 L${w / 2 + 18},10 L${w / 2 + 24},25`} fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M${w / 2 - 24},25 L${w / 2 - 18},10 L${w / 2 + 18},10 L${w / 2 + 24},25`} fill="none" stroke="#6d756d" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
            {/* Side corner steel reinforcement clasps */}
            <rect x={3} y={42} width={11} height={24} fill="url(#iron-rust)" stroke={INK} strokeWidth={1.3} />
            <rect x={w - 14} y={42} width={11} height={24} fill="url(#iron-rust)" stroke={INK} strokeWidth={1.3} />
            {/* Corner rivets */}
            <Rivet x={14} y={h - 17} />
            <Rivet x={w - 14} y={h - 17} />
            <Rivet x={22} y={48} r={2.1} />
            <Rivet x={w - 22} y={48} r={2.1} />
            {/* Recessed cast-iron 4-wheel combination dial housing */}
            <rect x={23} y={56} width={w - 46} height={68} rx={2} fill="#1a1e1b" stroke={INK} strokeWidth={2.2} />
            <rect x={26} y={59} width={w - 52} height={62} fill="none" stroke="#6f786f" strokeWidth={1.1} />
            {/* Brass nameplate strip above dials */}
            <rect x={w / 2 - 32} y={45} width={64} height={9} fill="url(#brass-aged)" stroke={INK} strokeWidth={1.1} />
            {solved && <rect x={14} y={36} width={w - 28} height={4.5} fill="#5ec27c" />}
          </g>
          {/* Knurled aged-ivory mechanical tumbler wheels */}
          {[0, 1, 2, 3].map((i) => {
            const dx = 37 + i * 31.5
            return (
              <g key={i}>
                {/* Deep wheel slot */}
                <rect x={dx - 2} y={67} width={26} height={44} rx={1.5} fill="#0e100f" stroke="#444b45" strokeWidth={1} />
                <rect x={dx} y={70} width={22} height={38} rx={1.5} fill="url(#paper-aged)" stroke={INK} strokeWidth={1.5} />
                {/* Top & bottom cylindrical curvature shadows on dial wheel */}
                <rect x={dx + 1} y={71} width={20} height={6} fill="rgba(16,14,10,0.34)" />
                <rect x={dx + 1} y={101} width={20} height={6} fill="rgba(16,14,10,0.38)" />
                <text x={dx + 11} y={95} textAnchor="middle" fontSize={14.5} fontWeight={800} fill={solved ? '#1e5e34' : INK} fontFamily="IBM Plex Mono, monospace">
                  {solved ? '4632'[i] : '0'}
                </text>
              </g>
            )
          })}
        </g>
      )

    case 'gear-blueprint':
      return (
        <g>
          {/* Creased 1987 Prussian-blue ammonia engineering blueprint taped onto damp workshop wall */}
          <g filter="url(#hand-ink)">
            <polygon points={`4,6 ${w - 3},3 ${w - 1},${h - 4} 6,${h - 2}`} fill="url(#blueprint-1987)" stroke={INK} strokeWidth={2.4} />
            <rect x={10} y={10} width={w - 20} height={h - 20} fill="none" stroke="rgba(218,233,247,0.38)" strokeWidth={1} />
            {/* Folded quarter-sheet pale crease lines */}
            <line x1={w / 2} y1={5} x2={w / 2 - 2} y2={h - 4} stroke="rgba(215,232,250,0.22)" strokeWidth={1.6} />
            <line x1={6} y1={h / 2} x2={w - 3} y2={h / 2 + 1} stroke="rgba(215,232,250,0.2)" strokeWidth={1.5} />
            {/* Water grime stain & edge hatch */}
            <ellipse cx={w - 26} cy={h - 22} rx={22} ry={14} fill="rgba(9, 18, 28, 0.42)" />
            {/* Masking tape corners */}
            <polygon points="-1,15 26,2 30,11 3,24" fill="url(#paper-tape)" stroke="rgba(20,16,12,0.4)" />
            <polygon points={`${w - 27},3 ${w - 1},15 ${w - 5},23 ${w - 31},11`} fill="url(#paper-tape)" stroke="rgba(20,16,12,0.4)" />
            {/* Engineering grid & hand-drafted gear schematic */}
            {[36, 66, 96, 122].map((gy) => (
              <line key={gy} x1={12} y1={gy} x2={w - 12} y2={gy} stroke="rgba(206,226,245,0.12)" />
            ))}
            <path d={gearPath(44, 79, 25, 20, 12)} fill="rgba(235,204,132,0.08)" stroke="#dfc07b" strokeWidth={1.7} />
            <circle cx={44} cy={79} r={8} fill="none" stroke="#dfc07b" strokeDasharray="2 2" strokeWidth={1} />
            <path d={gearPath(98, 79, 29, 24, 14)} fill="rgba(210,228,245,0.07)" stroke="#cfe0f0" strokeWidth={1.7} />
            <path d={gearPath(98, 79, 16, 12, 8)} fill="rgba(235,204,132,0.2)" stroke="#dfc07b" strokeWidth={1.5} />
            <path d={gearPath(136, 79, 17, 13, 10)} fill="none" stroke="#cfe0f0" strokeWidth={1.7} />
            <path d={gearPath(168, 79, 13, 10, 8)} fill="none" stroke="#dfc07b" strokeWidth={1.7} />
          </g>
          <text x={w / 2} y={24} textAnchor="middle" fontSize={11.2} fontWeight={700} fill="#dce6f0" fontFamily="Noto Serif KR, serif">
            선반 동력 기어 도면
          </text>
          <text x={w / 2} y={136} textAnchor="middle" fontSize={9.8} fill="#b7cfe6" fontFamily="IBM Plex Mono, monospace">
            D(24T)→A/B→C→E
          </text>
        </g>
      )

    case 'gear-panel':
      return (
        <g>
          {/* Heavy bolted cast-iron conduit gearbox mounted onto workshop concrete */}
          <g filter="url(#hand-ink)">
            {/* Top & bottom steel electrical conduit pipes entering box */}
            <rect x={w / 2 - 7} y={-14} width={14} height={18} fill="url(#steel-gray)" stroke={INK} strokeWidth={1.8} />
            <rect x={w / 2 - 10} y={-2} width={20} height={6} fill="url(#iron-rust)" stroke={INK} strokeWidth={1.2} />
            {/* Main cast-iron box chassis */}
            <rect x={0} y={0} width={w} height={h} rx={3} fill="url(#steel-gray)" stroke={INK} strokeWidth={2.7} />
            <rect x={0} y={0} width={w} height={h} fill="url(#pat-grime)" />
            <rect x={w - 14} y={4} width={11} height={h - 8} fill="url(#pat-crosshatch)" opacity={0.48} />
            {/* Recessed oily dark gear inspection window */}
            <rect x={9} y={10} width={w - 18} height={130} fill="#181b1c" stroke={INK} strokeWidth={1.8} />
            <rect x={9} y={10} width={w - 18} height={130} fill="url(#pat-crosshatch)" opacity={0.5} />
            {/* Corner hex bolts */}
            <Rivet x={7} y={7} r={2.2} />
            <Rivet x={w - 7} y={7} r={2.2} />
            <Rivet x={7} y={h - 7} r={2.2} />
            <Rivet x={w - 7} y={h - 7} r={2.2} />
            {/* Industrial caged pilot lamp bar */}
            <rect x={14} y={147} width={w - 28} height={22} rx={2} fill="#131617" stroke="#5b6264" strokeWidth={1.4} />
          </g>
          <g className={solved ? 'spin-cw' : ''} style={{ transformOrigin: '38px 54px' }}>
            <path d={gearPath(38, 54, 21, 16, 10)} fill="url(#brass-aged)" stroke={INK} strokeWidth={1.5} />
            <circle cx={38} cy={54} r={6.5} fill="#1f2223" stroke="#b89d68" strokeWidth={1.4} />
          </g>
          <g className={solved ? 'spin-ccw' : ''} style={{ transformOrigin: '74px 82px' }}>
            <path d={gearPath(74, 82, 19, 14, 10)} fill="#777e80" stroke={INK} strokeWidth={1.5} />
            <circle cx={74} cy={82} r={5.5} fill="#1f2223" stroke="#b89d68" strokeWidth={1.4} />
          </g>
          <g className={solved ? 'spin-cw' : ''} style={{ transformOrigin: '42px 116px' }}>
            <path d={gearPath(42, 116, 18, 13, 9)} fill="url(#brass-aged)" stroke={INK} strokeWidth={1.5} />
            <circle cx={42} cy={116} r={5.2} fill="#1f2223" stroke="#b89d68" strokeWidth={1.4} />
          </g>
          {/* Pilot lamp + protective wire cross */}
          <circle cx={w / 2} cy={158} r={6} fill={solved ? 'url(#green-led)' : 'url(#red-led)'} stroke={INK} strokeWidth={1.2} />
          <line x1={w / 2 - 5} y1={158} x2={w / 2 + 5} y2={158} stroke={INK} strokeWidth={0.9} opacity={0.65} />
          <line x1={w / 2} y1={153} x2={w / 2} y2={163} stroke={INK} strokeWidth={0.9} opacity={0.65} />
        </g>
      )

    case 'workshop-door':
      return (
        <g>
          {active ? (
            <>
              <ellipse cx={w / 2} cy={h * 0.5} rx={w * 0.44} ry={h * 0.4} fill="url(#amber-beam)" opacity={0.7} />
              <g transform={`translate(${w / 2}, ${h * 0.52})`}>
                <circle r={26} fill="rgba(22, 24, 20, 0.9)" stroke="#d6ae5e" strokeWidth={2.4} />
                <path d="M-8 0 L8 0 M2 -6 L8 0 L2 6" fill="none" stroke="#f0d693" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </>
          ) : (
            <g transform={`translate(0, ${h * 0.48})`} filter="url(#hand-ink)">
              {/* Heavy corroded iron security bar bolted across sliding warehouse door */}
              <rect x={8} y={-10} width={w - 16} height={24} fill="rgba(0,0,0,0.48)" />
              <rect x={8} y={-12} width={w - 16} height={22} rx={1.5} fill="url(#iron-rust)" stroke={INK} strokeWidth={2.4} />
              <rect x={8} y={-12} width={w - 16} height={22} fill="url(#pat-grime)" />
              {/* Bolted steel keepers */}
              <rect x={16} y={-17} width={16} height={32} fill="url(#steel-gray)" stroke={INK} strokeWidth={1.8} />
              <rect x={w - 32} y={-17} width={16} height={32} fill="url(#steel-gray)" stroke={INK} strokeWidth={1.8} />
              <Rivet x={24} y={-11} r={2} />
              <Rivet x={24} y={10} r={2} />
              <Rivet x={w - 24} y={-11} r={2} />
              <Rivet x={w - 24} y={10} r={2} />
              {/* Cast-iron padlock with shackle */}
              <path d={`M${w / 2 - 11},-16 A11,11 0 0 1 ${w / 2 + 11},-16`} fill="none" stroke="#5d6361" strokeWidth={5.5} />
              <path d={`M${w / 2 - 11},-16 A11,11 0 0 1 ${w / 2 + 11},-16`} fill="none" stroke={INK} strokeWidth={1.6} />
              <rect x={w / 2 - 17} y={-16} width={34} height={40} rx={3} fill="url(#steel-gray)" stroke={INK} strokeWidth={2.4} />
              <rect x={w / 2 - 17} y={4} width={34} height={18} fill="url(#pat-crosshatch)" opacity={0.45} />
              <circle cx={w / 2} cy={2} r={5.5} fill="url(#brass-aged)" stroke={INK} strokeWidth={1.3} />
              <rect x={w / 2 - 1.5} y={3} width={3} height={8} fill={INK} />
            </g>
          )}
        </g>
      )

    /* ───────────── ROOM 2: WINDOWLESS LEDGER VAULT ───────────── */
    case 'prism-chart':
      return (
        <g>
          {/* Cool-lit damp paper sheet pinned neatly inside the wooden wall bulletin board */}
          <g filter="url(#hand-ink)">
            <polygon points={`6,7 ${w - 1},9 ${w - 3},${h - 1} 4,${h - 3}`} fill="rgba(8,10,9,0.44)" />
            <path d={`M4,4 L${w - 3},6 L${w - 5},${h - 12} L${w - 16},${h - 3} L2,${h - 5} Z`} fill="url(#paper-aged-cool)" stroke={INK} strokeWidth={2.2} />
            <path d={`M4,4 L${w - 3},6 L${w - 5},${h - 12} L${w - 16},${h - 3} L2,${h - 5} Z`} fill="url(#pat-paper)" />
            <polygon points={`${w - 5},${h - 12} ${w - 16},${h - 11} ${w - 16},${h - 3}`} fill="#7c7662" stroke={INK} strokeWidth={1.2} />
            {/* Damp stain & pushpin with tiny shadow */}
            <ellipse cx={30} cy={h - 26} rx={20} ry={13} fill="rgba(72, 74, 58, 0.2)" />
            <ellipse cx={w / 2 + 2.5} cy={15} rx={4.5} ry={3.2} fill="rgba(0,0,0,0.45)" />
            <circle cx={w / 2} cy={12} r={4.4} fill="#9e2f26" stroke={INK} strokeWidth={1.3} />
            <circle cx={w / 2 - 1.2} cy={10.8} r={1.3} fill="#e69188" />
            {/* Ink Venn diagram */}
            <circle cx={w * 0.39} cy={79} r={24} fill="rgba(184, 50, 44, 0.52)" stroke={INK} strokeWidth={1.6} />
            <circle cx={w * 0.61} cy={79} r={24} fill="rgba(42, 96, 174, 0.52)" stroke={INK} strokeWidth={1.6} />
            <ellipse cx={w / 2} cy={79} rx={10.5} ry={19.5} fill="rgba(138, 52, 148, 0.78)" />
          </g>
          <text x={w / 2} y={33} textAnchor="middle" fontSize={12.2} fontWeight={800} fill={INK} fontFamily="Noto Serif KR, serif">
            광학 투과 안내
          </text>
          <text x={w / 2} y={124} textAnchor="middle" fontSize={11.2} fontWeight={800} fill="#6c1f75" fontFamily="Pretendard, sans-serif">
            적 + 청 = 자홍
          </text>
          <text x={w / 2} y={147} textAnchor="middle" fontSize={9.8} fontWeight={700} fill="#2a2822" fontFamily="Pretendard, sans-serif">
            필터 통과 후 중앙 합류
          </text>
        </g>
      )

    case 'optics-table':
      return (
        <g>
          {/* Intricate 1987 forensic olive-steel sloped optical lightbox console on metal desk */}
          <g filter="url(#hand-ink)">
            {/* Braided cloth power cord trailing out back-right onto desk */}
            <path d={`M${w - 22},24 Q${w + 6},32 ${w - 4},58`} fill="none" stroke={INK} strokeWidth={3.8} strokeLinecap="round" />
            <path d={`M${w - 22},24 Q${w + 6},32 ${w - 4},58`} fill="none" stroke="#474c48" strokeWidth={1.4} strokeDasharray="3 3" />
            {/* Heavy sloped steel chassis & vertical front apron */}
            <polygon points={`24,10 ${w - 24},10 ${w - 4},${h - 14} 4,${h - 14}`} fill="url(#steel-olive)" stroke={INK} strokeWidth={2.6} />
            <polygon points={`24,10 ${w - 24},10 ${w - 4},${h - 14} 4,${h - 14}`} fill="url(#pat-grime)" />
            <rect x={4} y={h - 14} width={w - 8} height={11} fill="#202622" stroke={INK} strokeWidth={2} />
            <rect x={4} y={h - 14} width={w - 8} height={11} fill="url(#pat-crosshatch)" opacity={0.5} />
            {/* Front knurled brass calibration knobs & serial plate */}
            <circle cx={30} cy={h - 8.5} r={3.5} fill="url(#brass-aged)" stroke={INK} strokeWidth={1.1} />
            <circle cx={46} cy={h - 8.5} r={3.5} fill="url(#brass-aged)" stroke={INK} strokeWidth={1.1} />
            <rect x={w / 2 - 24} y={h - 11.5} width={48} height={6} fill="#7f857b" stroke={INK} strokeWidth={0.9} />
            {/* Recessed smoked-glass optical grid tray */}
            <polygon points={`36,17 ${w - 36},17 ${w - 18},${h - 20} 18,${h - 20}`} fill="#161d1f" stroke={INK} strokeWidth={1.7} />
            {[0.2, 0.4, 0.6, 0.8].map((t) => (
              <line key={`c${t}`} x1={36 + (w - 72) * t} y1={17} x2={18 + (w - 36) * t} y2={h - 20} stroke="rgba(195,212,206,0.18)" />
            ))}
            {[0.25, 0.5, 0.75].map((t) => (
              <line key={`r${t}`} x1={36 - 18 * t} y1={17 + (h - 37) * t} x2={w - 36 + 18 * t} y2={17 + (h - 37) * t} stroke="rgba(195,212,206,0.18)" />
            ))}
            {/* Diagonal etched glass reflection glint */}
            <polygon points="48,18 72,18 42,64 26,64" fill="rgba(218,232,226,0.06)" />
            {/* Brass side beam emitters */}
            <rect x={14} y={30} width={15} height={9} rx={1.5} fill="url(#brass-aged)" stroke={INK} strokeWidth={1.3} />
            <circle cx={28} cy={34.5} r={3.6} fill="#d63d3d" stroke={INK} strokeWidth={0.8} />
            <rect x={8} y={55} width={15} height={9} rx={1.5} fill="url(#brass-aged)" stroke={INK} strokeWidth={1.3} />
            <circle cx={22} cy={59.5} r={3.6} fill="#367fd6" stroke={INK} strokeWidth={0.8} />
            {/* Filter prisms & brass collector lens */}
            <polygon points="176,20 184,26 176,32 168,26" fill="#c73642" stroke="#f0b6bc" strokeWidth={1} />
            <polygon points="138,63 146,69 138,75 130,69" fill="#2b70c7" stroke="#aed0fa" strokeWidth={1} />
            <circle cx={w - 44} cy={46} r={11.5} fill={solved ? '#b846c7' : '#242d31'} stroke="url(#brass-aged)" strokeWidth={2.4} />
          </g>
          {solved && (
            <g filter="url(#ink-glow)">
              <polyline points={`29,34.5 124,34.5 124,26 ${w - 44},26 ${w - 44},46`} fill="none" stroke="#ff5e6c" strokeWidth={2.3} />
              <polyline points={`23,59.5 78,59.5 78,69 196,69 196,46 ${w - 44},46`} fill="none" stroke="#53a4ff" strokeWidth={2.3} />
            </g>
          )}
        </g>
      )

    case 'projection-frames':
      return (
        <g>
          {/* Authentic folded 1987 Prussian-blue 3-view architectural blueprint inside wall board */}
          <g filter="url(#hand-ink)">
            <rect x={3} y={4} width={w} height={h} fill="rgba(6,8,9,0.45)" />
            <rect x={0} y={0} width={w} height={h} rx={1.5} fill="url(#blueprint-1987)" stroke={INK} strokeWidth={2.4} />
            {/* Inner drafting border & center crease */}
            <rect x={6} y={6} width={w - 12} height={h - 12} fill="none" stroke="rgba(220,235,248,0.34)" strokeWidth={1} />
            <line x1={w / 2} y1={2} x2={w / 2} y2={h - 2} stroke="rgba(215,232,250,0.2)" strokeWidth={1.4} />
            <line x1={2} y1={h / 2} x2={w - 2} y2={h / 2} stroke="rgba(215,232,250,0.16)" strokeWidth={1.3} />
            {/* Pushpins */}
            <circle cx={14} cy={12} r={4} fill="#9e2f26" stroke={INK} strokeWidth={1.2} />
            <circle cx={w - 14} cy={12} r={4} fill="#9e2f26" stroke={INK} strokeWidth={1.2} />
          </g>
          <text x={w / 2} y={24} textAnchor="middle" fontSize={11.8} fontWeight={700} fill="#e2dcc8" fontFamily="Noto Serif KR, serif">
            구내식당 3면 건축 도면
          </text>
          {[
            { label: '평면', ox: 16, cells: [[0, 2], [0, 0], [1, 1], [2, 0]] },
            { label: '정면', ox: 88, bars: [3, 4, 2] },
            { label: '우측', ox: 160, bars: [1, 4, 3] },
          ].map((p, idx) => (
            <g key={idx} transform={`translate(${p.ox}, 34)`}>
              <rect x={0} y={0} width={64} height={116} fill="rgba(10,22,36,0.6)" stroke="rgba(222,226,214,0.5)" strokeWidth={1.2} />
              <text x={32} y={16} textAnchor="middle" fontSize={10} fill="#ded5bc" fontFamily="Pretendard, sans-serif">
                {p.label}
              </text>
              {p.cells ? (
                <g transform="translate(8, 28)">
                  {[0, 1, 2].map((c) =>
                    [0, 1, 2].map((r) => {
                      const on = p.cells!.some(([cx, cy]) => cx === c && cy === r)
                      return (
                        <rect key={`${c}-${r}`} x={c * 16} y={r * 16} width={14} height={14} fill={on ? '#cfa04c' : '#112336'} stroke="#7494b5" strokeWidth={0.8} />
                      )
                    }),
                  )}
                </g>
              ) : (
                <g transform="translate(8, 26)">
                  {p.bars!.map((bh, bi) => (
                    <rect key={bi} x={bi * 16} y={(4 - bh) * 18} width={13} height={bh * 18} fill="#cbd9e8" opacity={0.82} />
                  ))}
                </g>
              )}
            </g>
          ))}
          <text x={w / 2} y={h - 11} textAnchor="middle" fontSize={9.8} fill="#bfd0e0" fontFamily="Pretendard, sans-serif">
            시공 변경 · 천장 상부 구획
          </text>
        </g>
      )

    case 'syllable-tablet':
      return (
        <g>
          {/* Weathered riveted brushed-aluminum & bakelite room-code plate on the metal desk */}
          <g filter="url(#hand-ink)">
            <polygon points={`16,10 ${w - 16},10 ${w - 4},${h - 11} 4,${h - 11}`} fill="#9a9584" stroke={INK} strokeWidth={2.4} />
            <polygon points={`16,10 ${w - 16},10 ${w - 4},${h - 11} 4,${h - 11}`} fill="url(#pat-grime)" />
            {/* Beveled metal plate edge thickness */}
            <rect x={4} y={h - 11} width={w - 8} height={6} fill="#504d44" stroke={INK} strokeWidth={1.6} />
            <Rivet x={19} y={16} r={2} />
            <Rivet x={w - 19} y={16} r={2} />
            <Rivet x={12} y={h - 16} r={2} />
            <Rivet x={w - 12} y={h - 16} r={2} />
          </g>
          <g transform="translate(26, 17)" fontSize={12.2} fontWeight={800} fontFamily="Noto Serif KR, serif" textAnchor="middle">
            {[
              ['다', '구', '장'],
              ['식', '락', '당'],
              ['천', '밀', '실'],
            ].map((row, r) =>
              row.map((ch, c) => (
                <g key={`${r}-${c}`} transform={`translate(${c * 44}, ${r * 20})`}>
                  <rect x={0} y={0} width={38} height={17.5} fill="#cfc4a8" stroke={INK} strokeWidth={1.2} />
                  <text x={19} y={13} fill={INK}>{ch}</text>
                </g>
              )),
            )}
          </g>
        </g>
      )

    case 'planetarium-seal':
      return (
        <g>
          {/* Heavy 1987 conduit-fed industrial steel cipher box bolted beside fire door */}
          <g filter="url(#hand-ink)">
            <rect x={w / 2 - 7} y={-16} width={14} height={20} fill="url(#steel-gray)" stroke={INK} strokeWidth={1.8} />
            <rect x={w / 2 - 10} y={-2} width={20} height={6} fill="url(#iron-rust)" stroke={INK} strokeWidth={1.2} />
            <rect x={0} y={0} width={w} height={h} rx={3} fill="url(#steel-gray)" stroke={INK} strokeWidth={2.7} />
            <rect x={0} y={0} width={w} height={h} fill="url(#pat-grime)" />
            <rect x={w - 14} y={4} width={11} height={h - 8} fill="url(#pat-crosshatch)" opacity={0.45} />
            {/* Recessed smoked status window */}
            <rect x={11} y={12} width={w - 22} height={36} fill="#16191a" stroke={INK} strokeWidth={1.8} />
            <Rivet x={8} y={8} r={2} />
            <Rivet x={w - 8} y={8} r={2} />
            <Rivet x={8} y={h - 8} r={2} />
            <Rivet x={w - 8} y={h - 8} r={2} />
            {/* Key well recess */}
            <rect x={12} y={55} width={w - 24} height={86} fill="#232729" stroke={INK} strokeWidth={1.4} />
          </g>
          <text x={w / 2} y={35} textAnchor="middle" fontSize={12.8} fontWeight={800} fill={solved ? '#5fc480' : '#d6b26f'} fontFamily="Noto Serif KR, serif">
            {solved ? '해제됨' : '구역 잠금'}
          </text>
          {/* Tactile weathered bakelite key caps with individual shadows */}
          <g transform="translate(18, 61)">
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <g key={`${r}-${c}`} transform={`translate(${c * 26}, ${r * 26})`}>
                  <rect x={1.5} y={2} width={21} height={20} rx={2} fill="#0e1010" />
                  <rect x={0} y={0} width={21} height={20} rx={2} fill="url(#paper-aged-cool)" stroke={INK} strokeWidth={1.3} />
                  <line x1={3} y1={3} x2={17} y2={3} stroke="rgba(255,250,238,0.35)" strokeWidth={1} />
                </g>
              )),
            )}
          </g>
          <circle cx={w / 2} cy={159} r={6.2} fill={solved ? 'url(#green-led)' : 'url(#red-led)'} stroke={INK} strokeWidth={1.4} />
        </g>
      )

    case 'planetarium-door':
      return (
        <g>
          {active ? (
            <>
              <ellipse cx={w / 2} cy={h * 0.5} rx={w * 0.45} ry={h * 0.4} fill="url(#amber-beam)" opacity={0.7} />
              <g transform={`translate(${w / 2}, ${h * 0.5})`}>
                <circle r={26} fill="rgba(22, 24, 21, 0.9)" stroke="#d6ae5e" strokeWidth={2.5} />
                <path d="M-7 0 L7 0 M2 -6 L8 0 L2 6" fill="none" stroke="#f0d693" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </>
          ) : (
            <g transform={`translate(0, ${h * 0.5})`} filter="url(#hand-ink)">
              <rect x={12} y={-8} width={w - 24} height={20} fill="rgba(0,0,0,0.45)" />
              <rect x={12} y={-10} width={w - 24} height={20} rx={1.5} fill="url(#iron-rust)" stroke={INK} strokeWidth={2.2} />
              <rect x={12} y={-10} width={w - 24} height={20} fill="url(#pat-grime)" />
              <rect x={w / 2 - 18} y={-20} width={36} height={40} rx={3} fill="url(#steel-gray)" stroke={INK} strokeWidth={2.3} />
              <rect x={w / 2 - 18} y={2} width={36} height={16} fill="url(#pat-crosshatch)" opacity={0.45} />
              <circle cx={w / 2} cy={0} r={5.8} fill="url(#red-led)" stroke={INK} strokeWidth={1.2} />
            </g>
          )}
        </g>
      )

    /* ───────────── ROOM 3: SEALED CAFETERIA KITCHEN ───────────── */
    case 'brass-mobile':
      return (
        <g className="mobile-sway" style={{ transformOrigin: `${w * 0.5}px 8px` }}>
          {/* Soft wall shadow silhouette behind entire kitchen hanging balance */}
          <g transform="translate(8, 10)" opacity={0.28}>
            <rect x={64} y={40} width={228} height={6} fill="#080a08" />
            <rect x={26} y={98} width={132} height={5} fill="#080a08" />
            <rect x={212} y={98} width={116} height={5} fill="#080a08" />
            <rect x={252} y={187} width={92} height={4.5} fill="#080a08" />
            <polygon points="28,145 48,167 28,189 8,167" fill="#080a08" />
            <polygon points="156,145 176,182 136,182" fill="#080a08" />
            <circle cx={214} cy={166} r={18} fill="#080a08" />
            <circle cx={254} cy={246} r={16.5} fill="#080a08" />
            <rect x={324} y={227} width={34} height={34} rx={3} fill="#080a08" />
          </g>
          <g filter="url(#hand-ink)">
            {/* Bolted ceiling steel hook bracket */}
            <rect x={w * 0.5 - 16} y={0} width={32} height={12} rx={1.5} fill="url(#steel-gray)" stroke={INK} strokeWidth={1.8} />
            <Rivet x={w * 0.5 - 10} y={6} r={1.8} />
            <Rivet x={w * 0.5 + 10} y={6} r={1.8} />
            {/* Main beam & balance pivot */}
            <rect x={w * 0.5 - 1.5} y={12} width={3} height={30} fill="#2c302e" stroke={INK} strokeWidth={0.7} />
            <rect x={64} y={40} width={228} height={6.5} rx={1.5} fill="url(#steel-gray)" stroke={INK} strokeWidth={1.6} />
            <circle cx={w * 0.5} cy={43} r={5.5} fill="url(#brass-aged)" stroke={INK} strokeWidth={1.5} />

            {/* Left sub-beam A */}
            <rect x={63} y={46} width={2.4} height={54} fill="#2c302e" />
            <rect x={26} y={98} width={132} height={5.2} rx={1.5} fill="url(#steel-gray)" stroke={INK} strokeWidth={1.5} />
            <circle cx={64} cy={100.5} r={4.5} fill="url(#brass-aged)" stroke={INK} strokeWidth={1.3} />
            {/* Diamond kraft parcel tied with hemp twine */}
            <rect x={27} y={103} width={2.2} height={44} fill="#8a7450" />
            <polygon points="28,145 49,167 28,189 7,167" fill="url(#kraft-parcel)" stroke={INK} strokeWidth={2} />
            <polygon points="28,145 49,167 28,189 7,167" fill="url(#pat-paper)" />
            <line x1={18} y1={156} x2={38} y2={178} stroke="#47331a" strokeWidth={1.1} />
            <line x1={38} y1={156} x2={18} y2={178} stroke="#47331a" strokeWidth={1.1} />
            {/* Triangle kraft parcel */}
            <rect x={155} y={103} width={2.2} height={44} fill="#8a7450" />
            <polygon points="156,145 177,183 135,183" fill="url(#kraft-parcel)" stroke={INK} strokeWidth={2} />
            <polygon points="156,145 177,183 135,183" fill="url(#pat-hatch)" opacity={0.28} />

            {/* Right sub-beam B */}
            <rect x={291} y={46} width={2.4} height={54} fill="#2c302e" />
            <rect x={212} y={98} width={116} height={5.2} rx={1.5} fill="url(#steel-gray)" stroke={INK} strokeWidth={1.5} />
            <circle cx={292} cy={100.5} r={4.5} fill="url(#brass-aged)" stroke={INK} strokeWidth={1.3} />
            {/* Round parcel */}
            <rect x={213} y={103} width={2.2} height={44} fill="#8a7450" />
            <circle cx={214} cy={166} r={18} fill="url(#kraft-parcel)" stroke={INK} strokeWidth={2} />
            <circle cx={214} cy={166} r={18} fill="url(#pat-paper)" />

            {/* Sub-beam C */}
            <rect x={302} y={103} width={2.2} height={86} fill="#2c302e" />
            <rect x={252} y={187} width={92} height={4.8} rx={1.5} fill="url(#steel-gray)" stroke={INK} strokeWidth={1.4} />
            <circle cx={276} cy={189.2} r={4} fill="url(#brass-aged)" stroke={INK} strokeWidth={1.2} />
            {/* Star parcel */}
            <rect x={253} y={191} width={2} height={38} fill="#8a7450" />
            <circle cx={254} cy={246} r={16.5} fill="url(#kraft-parcel)" stroke={INK} strokeWidth={1.9} />
            <circle cx={254} cy={246} r={16.5} fill="url(#pat-paper)" />
            {/* Cast-iron 2근 hanging weight with top iron ring */}
            <rect x={340} y={191} width={2} height={32} fill="#2c302e" />
            <circle cx={341} cy={224} r={4.5} fill="none" stroke="#4f5456" strokeWidth={2.2} />
            <polygon points="327,227 355,227 358,261 324,261" fill="url(#steel-gray)" stroke={INK} strokeWidth={2} />
            <polygon points="327,227 355,227 358,261 324,261" fill="url(#pat-grime)" />
          </g>
          <text x={28} y={172} textAnchor="middle" fontSize={13.5} fontWeight={800} fill={INK}>◆</text>
          <text x={156} y={176} textAnchor="middle" fontSize={12.5} fontWeight={800} fill={INK}>▲</text>
          <text x={214} y={171} textAnchor="middle" fontSize={13.5} fontWeight={800} fill={INK}>●</text>
          <text x={254} y={251.5} textAnchor="middle" fontSize={14} fontWeight={800} fill={INK}>★</text>
          <text x={341} y={249} textAnchor="middle" fontSize={12} fontWeight={800} fill="#d9cfb4" fontFamily="IBM Plex Mono, monospace">2근</text>
        </g>
      )

    case 'torque-memo':
      return (
        <g>
          {/* Grease-stained, curling cafeteria ration memo taped onto damp wall tiles */}
          <g filter="url(#hand-ink)">
            <polygon points={`7,9 ${w - 1},6 ${w - 3},${h - 1} 5,${h + 1}`} fill="rgba(7,9,8,0.46)" />
            <path d={`M4,5 L${w - 3},3 L${w - 6},${h - 16} L${w - 18},${h - 4} L2,${h - 3} Z`} fill="url(#paper-aged)" stroke={INK} strokeWidth={2.2} />
            <path d={`M4,5 L${w - 3},3 L${w - 6},${h - 16} L${w - 18},${h - 4} L2,${h - 3} Z`} fill="url(#pat-paper)" />
            <polygon points={`${w - 6},${h - 16} ${w - 18},${h - 15} ${w - 18},${h - 4}`} fill="#8b7c5c" stroke={INK} strokeWidth={1.2} />
            {/* Kitchen grease smudge & yellowing top tape */}
            <ellipse cx={36} cy={h - 26} rx={24} ry={15} fill="rgba(104, 82, 44, 0.22)" />
            <polygon points={`${w / 2 - 24},-2 ${w / 2 + 23},-4 ${w / 2 + 21},9 ${w / 2 - 22},10`} fill="url(#paper-tape)" stroke="rgba(20,16,12,0.38)" />
            <rect x={22} y={42} width={w - 44} height={1.6} fill="#6e2920" />
            <line x1={32} y1={84} x2={w - 32} y2={84} stroke={INK} strokeWidth={2.6} />
            <polygon points={`${w / 2},84 ${w / 2 - 9},102 ${w / 2 + 9},102`} fill="#8b261e" stroke={INK} strokeWidth={1.4} />
          </g>
          <text x={w / 2} y={34} textAnchor="middle" fontSize={12.8} fontWeight={800} fill={INK} fontFamily="Noto Serif KR, serif">
            배급 계량표
          </text>
          <text x={w / 2} y={126} textAnchor="middle" fontSize={11.2} fontWeight={800} fill="#26211c" fontFamily="IBM Plex Mono, monospace">
            W₁×d₁ = W₂×d₂
          </text>
          <text x={w / 2} y={149} textAnchor="middle" fontSize={12.2} fontWeight={800} fill="#87241c" letterSpacing="0.16em">
            ◆ ● ★ ▲
          </text>
        </g>
      )

    case 'mobile-vault':
      return (
        <g>
          {/* Weathered gray industrial steel kitchen ration lockbox on stainless counter */}
          <g filter="url(#hand-ink)">
            <polygon points={`10,12 ${w - 10},12 ${w - 2},24 2,24`} fill="#545a5c" stroke={INK} strokeWidth={2.2} />
            <polygon points={`10,12 ${w - 10},12 ${w - 2},24 2,24`} fill="url(#pat-grime)" />
            <rect x={2} y={24} width={w - 4} height={h - 30} rx={2.5} fill="url(#steel-gray)" stroke={INK} strokeWidth={2.6} />
            <rect x={2} y={24} width={w - 4} height={h - 30} fill="url(#pat-grime)" />
            <rect x={w - 14} y={26} width={11} height={h - 34} fill="url(#pat-crosshatch)" opacity={0.45} />
            <rect x={14} y={35} width={w - 28} height={h - 50} rx={2} fill="#181c1d" stroke={INK} strokeWidth={1.7} />
            <Rivet x={9} y={31} r={1.8} />
            <Rivet x={w - 9} y={31} r={1.8} />
            <Rivet x={9} y={h - 13} r={1.8} />
            <Rivet x={w - 9} y={h - 13} r={1.8} />
          </g>
          {['◆', '●', '★', '▲'].map((sym, i) => (
            <g key={sym} transform={`translate(${24 + i * 33}, 42)`}>
              <text x={12} y={9} textAnchor="middle" fontSize={9.8} fill="#cfb278">{sym}</text>
              <rect x={0} y={14} width={24} height={35} rx={1.5} fill="url(#paper-aged)" stroke={INK} strokeWidth={1.5} />
              <rect x={1} y={15} width={22} height={5} fill="rgba(16,14,10,0.32)" />
              <rect x={1} y={43} width={22} height={5} fill="rgba(16,14,10,0.36)" />
              <text x={12} y={37.5} textAnchor="middle" fontSize={14} fontWeight={800} fill={solved ? '#1e5e34' : INK} fontFamily="IBM Plex Mono, monospace">
                {solved ? '9463'[i] : '0'}
              </text>
            </g>
          ))}
        </g>
      )

    case 'music-rules':
      return (
        <g>
          {/* Warped 1987 wooden masonite clipboard holding taped-together jagged torn note scraps */}
          <g filter="url(#hand-ink)">
            <polygon points={`10,8 ${w - 10},8 ${w - 3},${h - 6} 3,${h - 6}`} fill="url(#wood-plank)" stroke={INK} strokeWidth={2.4} />
            <polygon points={`10,8 ${w - 10},8 ${w - 3},${h - 6} 3,${h - 6}`} fill="url(#pat-wood)" />
            {/* Rusty metal spring clip */}
            <rect x={w / 2 - 22} y={3} width={44} height={12} rx={2} fill="url(#steel-gray)" stroke={INK} strokeWidth={1.6} />
            <circle cx={w / 2} cy={6} r={3} fill="#252928" stroke={INK} strokeWidth={1} />
            {/* Jagged torn overlapping scraps */}
            <polygon points={`18,22 76,20 71,36 75,55 16,58 21,40`} fill="#cfc5ab" stroke={INK} strokeWidth={1.3} />
            <polygon points={`78,24 ${w - 16},21 ${w - 19},41 ${w - 15},58 75,54 79,38`} fill="#bfb395" stroke={INK} strokeWidth={1.3} />
            <polygon points={`19,60 66,57 98,61 ${w - 19},58 ${w - 15},${h - 15} 17,${h - 13}`} fill="#c8bc9e" stroke={INK} strokeWidth={1.3} />
            <rect x={16} y={20} width={w - 32} height={h - 34} fill="url(#pat-paper)" />
            {/* Translucent yellowed cellophane tape strips holding fragments */}
            <rect x={52} y={47} width={44} height={10} transform="rotate(-11 74 52)" fill="url(#paper-tape)" stroke="rgba(20,16,12,0.3)" />
            <rect x={34} y={24} width={28} height={8} transform="rotate(14 48 28)" fill="url(#paper-tape)" stroke="rgba(20,16,12,0.28)" />
          </g>
          <text x={w / 2} y={44} textAnchor="middle" fontSize={11.2} fontWeight={800} fill="#8a2119" fontFamily="Noto Serif KR, serif">
            입 닫아라
          </text>
          <text x={w / 2} y={77} textAnchor="middle" fontSize={9.8} fontWeight={700} fill="#241f19" fontFamily="Pretendard, sans-serif">
            67조각 쪽지 복원
          </text>
        </g>
      )

    case 'music-cylinder':
      return (
        <g>
          {/* Weathered 1987 Korean beige enamel cafeteria intercom with coiled cord & cracked red '레' key */}
          <g filter="url(#hand-ink)">
            {/* Coiled black handset cord emerging from left flank */}
            <path d="M2,56 Q-9,62 -3,69 Q-10,75 -2,82 Q-8,88 3,93" fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
            <polygon points={`10,16 ${w - 10},16 ${w - 2},30 2,30`} fill="#aba188" stroke={INK} strokeWidth={2.4} />
            <rect x={2} y={30} width={w - 4} height={h - 36} rx={2.5} fill="url(#enamel-beige)" stroke={INK} strokeWidth={2.6} />
            <rect x={2} y={30} width={w - 4} height={h - 36} fill="url(#pat-grime)" />
            <rect x={w - 15} y={32} width={12} height={h - 40} fill="url(#pat-hatch)" opacity={0.4} />
            {/* Slotted acoustic speaker grille left */}
            <rect x={14} y={42} width={64} height={58} rx={2} fill="#1d201e" stroke={INK} strokeWidth={1.7} />
            {[49, 57, 65, 73, 81, 89].map((gy) => (
              <rect key={gy} x={20} y={gy} width={52} height={3.2} fill="#464b47" />
            ))}
            {/* 5 push-key housing right */}
            <rect x={87} y={42} width={86} height={58} rx={2} fill="#232725" stroke={INK} strokeWidth={1.7} />
            <Rivet x={10} y={36} r={1.8} />
            <Rivet x={10} y={h - 12} r={1.8} />
            <Rivet x={w - 10} y={h - 12} r={1.8} />
          </g>
          {['도', '레', '미', '솔', '라'].map((note, ti) => (
            <g key={note} transform={`translate(${92 + ti * 15.5}, 49)`}>
              <rect x={0} y={0} width={12.5} height={34} rx={1.2} fill={ti === 1 ? '#87261f' : '#cfc5aa'} stroke={INK} strokeWidth={1.2} />
              {ti === 1 && <path d="M2,10 L10,19 M9,9 L3,23" stroke={INK} strokeWidth={1.2} />}
              <text x={6.2} y={45} textAnchor="middle" fontSize={7.6} fontWeight={700} fill="#d9cfb4">{note}</text>
            </g>
          ))}
          <circle cx={w - 14} cy={36} r={3.8} fill={solved ? 'url(#green-led)' : 'url(#red-led)'} stroke={INK} strokeWidth={1} />
        </g>
      )

    case 'belfry-gate':
      return (
        <g>
          {active ? (
            <>
              <ellipse cx={w / 2} cy={h * 0.45} rx={w * 0.48} ry={h * 0.45} fill="url(#amber-beam)" opacity={0.78} />
              <rect x={26} y={14} width={w - 52} height={h - 68} rx={2} fill="none" stroke="#d9aa57" strokeWidth={2.6} filter="url(#ink-glow)" />
              <g transform={`translate(${w / 2}, ${h * 0.56})`}>
                <circle r={26} fill="rgba(20, 21, 18, 0.92)" stroke="#d9aa57" strokeWidth={2.5} />
                <path d="M0 9 L0 -9 M-8 -1 L0 -9 L8 -1" fill="none" stroke="#f2dca4" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </>
          ) : (
            <g filter="url(#hand-ink)">
              {/* Rusted slide-bolt latch screwed into ceiling hatch frame */}
              <rect x={w / 2 - 46} y={h * 0.42 + 2} width={92} height={15} fill="rgba(0,0,0,0.5)" />
              <rect x={w / 2 - 46} y={h * 0.42} width={92} height={14} rx={1.5} fill="url(#iron-rust)" stroke={INK} strokeWidth={2.2} />
              <rect x={w / 2 - 46} y={h * 0.42} width={92} height={14} fill="url(#pat-grime)" />
              <Rivet x={w / 2 - 36} y={h * 0.42 + 7} r={2} />
              <Rivet x={w / 2 + 36} y={h * 0.42 + 7} r={2} />
              <circle cx={w / 2} cy={h * 0.42 + 7} r={16} fill="url(#steel-gray)" stroke={INK} strokeWidth={2.2} />
              <circle cx={w / 2} cy={h * 0.42 + 7} r={5.2} fill="url(#red-led)" stroke={INK} strokeWidth={1} />
            </g>
          )}
        </g>
      )

    /* ───────────── ROOM 4: CRAMPED ATTIC ABOVE CEILING ───────────── */
    case 'dome-plaque':
      return (
        <g>
          {/* Dusty weathered bakelite-backed electrical spec card propped on timber post shelf */}
          <g filter="url(#hand-ink)">
            <polygon points={`13,15 ${w - 5},11 ${w + 1},${h - 7} 7,${h - 3}`} fill="rgba(6,5,4,0.52)" />
            <polygon points={`10,12 ${w - 8},8 ${w - 2},${h - 10} 4,${h - 6}`} fill="url(#paper-aged)" stroke={INK} strokeWidth={2.4} />
            <polygon points={`10,12 ${w - 8},8 ${w - 2},${h - 10} 4,${h - 6}`} fill="url(#pat-paper)" />
            {/* Attic dust & grime smudge along bottom edge */}
            <polygon points={`6,${h - 32} ${w - 4},${h - 36} ${w - 2},${h - 10} 4,${h - 6}`} fill="url(#pat-hatch)" opacity={0.32} />
            {/* Top rusty hanging grommet hole */}
            <circle cx={w / 2} cy={17} r={3.2} fill="#251d14" stroke="#6b5235" strokeWidth={1.3} />
            <rect x={24} y={44} width={w - 48} height={1.6} fill="#7d241c" />
          </g>
          <text x={w / 2} y={37} textAnchor="middle" fontSize={12.2} fontWeight={800} fill={INK} fontFamily="Noto Serif KR, serif">
            비상 배전반 규격
          </text>
          <text x={w / 2} y={76} textAnchor="middle" fontSize={13.2} fontWeight={800} fill="#87221a" fontFamily="IBM Plex Mono, monospace">
            12·4·8시 = 13A
          </text>
          <text x={w / 2} y={102} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="#253139" fontFamily="IBM Plex Mono, monospace">
            6시(접지) = 9A
          </text>
        </g>
      )

    case 'astrolabe-pedestal': {
      const cx = w / 2
      const cy = 128
      return (
        <g>
          {/* Heavy hand-inked 1987 cast-iron industrial 3-ring rotary phase breaker drum */}
          <g filter="url(#hand-ink)">
            {/* Twin armored curved electrical conduit cables running into the attic plywood */}
            <path d={`M${cx - 56},${cy + 74} Q${cx - 86},${h - 54} ${cx - 98},${h - 16}`} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
            <path d={`M${cx - 56},${cy + 74} Q${cx - 86},${h - 54} ${cx - 98},${h - 16}`} fill="none" stroke="#474d4c" strokeWidth={6} strokeLinecap="round" strokeDasharray="5 3" />
            <path d={`M${cx + 56},${cy + 74} Q${cx + 86},${h - 54} ${cx + 98},${h - 16}`} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
            <path d={`M${cx + 56},${cy + 74} Q${cx + 86},${h - 54} ${cx + 98},${h - 16}`} fill="none" stroke="#474d4c" strokeWidth={6} strokeLinecap="round" strokeDasharray="5 3" />

            {/* Bolted cast-iron flanged pedestal base biting into plywood */}
            <polygon points={`${cx - 92},${h - 10} ${cx + 92},${h - 10} ${cx + 76},${h - 38} ${cx - 76},${h - 38}`} fill="url(#steel-gray)" stroke={INK} strokeWidth={2.7} />
            <polygon points={`${cx - 92},${h - 10} ${cx + 92},${h - 10} ${cx + 76},${h - 38} ${cx - 76},${h - 38}`} fill="url(#pat-grime)" />
            <rect x={cx - 92} y={h - 14} width={184} height={6} fill="#1d2021" stroke={INK} strokeWidth={1.6} />
            <Rivet x={cx - 76} y={h - 22} r={3} />
            <Rivet x={cx + 76} y={h - 22} r={3} />
            <Rivet x={cx - 48} y={h - 30} r={2.4} />
            <Rivet x={cx + 48} y={h - 30} r={2.4} />

            {/* Heavy vertical cast support stanchions */}
            <rect x={cx - 28} y={cy + 82} width={18} height={h - cy - 114} fill="url(#steel-gray)" stroke={INK} strokeWidth={2.2} />
            <rect x={cx + 10} y={cy + 82} width={18} height={h - cy - 114} fill="url(#steel-gray)" stroke={INK} strokeWidth={2.2} />
            <rect x={cx - 28} y={cy + 82} width={18} height={h - cy - 114} fill="url(#pat-crosshatch)" opacity={0.45} />
            <rect x={cx + 10} y={cy + 82} width={18} height={h - cy - 114} fill="url(#pat-crosshatch)" opacity={0.45} />

            {/* Outer bolted cast-iron drum bezel with rust & radial rivets */}
            <circle cx={cx} cy={cy} r={102} fill="url(#steel-olive)" stroke={INK} strokeWidth={3.2} />
            <circle cx={cx} cy={cy} r={102} fill="url(#pat-grime)" />
            <path d={`M${cx + 40},${cy - 90} A100,100 0 0 1 ${cx - 42},${cy + 90}`} fill="none" stroke="rgba(12,14,12,0.5)" strokeWidth={10} />
            {[30, 90, 150, 210, 270, 330].map((deg) => {
              const rad = (deg * Math.PI) / 180
              return <Rivet key={deg} x={cx + Math.cos(rad) * 94} y={cy + Math.sin(rad) * 94} r={2.3} />
            })}

            {/* Deep recessed industrial switchboard dial cavity */}
            <circle cx={cx} cy={cy} r={86} fill="#141716" stroke={INK} strokeWidth={2.4} />
            <circle cx={cx} cy={cy} r={86} fill="url(#pat-crosshatch)" opacity={0.4} />
            {/* 6 copper busbar spokes */}
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = ((deg - 90) * Math.PI) / 180
              return (
                <line
                  key={deg}
                  x1={cx + Math.cos(rad) * 28}
                  y1={cy + Math.sin(rad) * 28}
                  x2={cx + Math.cos(rad) * 82}
                  y2={cy + Math.sin(rad) * 82}
                  stroke="#5e4a2b"
                  strokeWidth={2.2}
                />
              )
            })}
          </g>

          {/* Animated concentric aged-brass & oxidized-copper phase rings */}
          <g className={solved ? 'spin-cw' : ''} style={{ transformOrigin: `${cx}px ${cy}px` }}>
            <circle cx={cx} cy={cy} r={73} fill="none" stroke="#9e793e" strokeWidth={6.5} strokeDasharray="20 9" />
            <circle cx={cx} cy={cy} r={73} fill="none" stroke={INK} strokeWidth={1.1} />
          </g>
          <g className={solved ? 'spin-ccw' : ''} style={{ transformOrigin: `${cx}px ${cy}px` }}>
            <circle cx={cx} cy={cy} r={51} fill="none" stroke="#7c968b" strokeWidth={4.5} strokeDasharray="15 7" />
            <circle cx={cx} cy={cy} r={51} fill="none" stroke={INK} strokeWidth={1} />
          </g>
          <circle cx={cx} cy={cy} r={29} fill="#232826" stroke="url(#brass-aged)" strokeWidth={2.8} />

          {/* 4 Sightline indicator markers */}
          {[0, 120, 180, 240].map((deg) => (
            <g key={deg} transform={`rotate(${deg} ${cx} ${cy})`}>
              <polygon points={`${cx},${cy - 107} ${cx - 7.5},${cy - 90} ${cx + 7.5},${cy - 90}`} fill={solved ? '#56b874' : '#b83529'} stroke={INK} strokeWidth={1.5} />
            </g>
          ))}

          {/* Center caged pilot indicator */}
          <circle cx={cx} cy={cy} r={12} fill={solved ? 'url(#green-led)' : 'url(#red-led)'} stroke={INK} strokeWidth={1.6} />
          <text x={cx} y={cy + 3.8} textAnchor="middle" fontSize={9.8} fontWeight={800} fill="#f2e8d2" fontFamily="IBM Plex Mono, monospace">
            13A
          </text>
        </g>
      )
    }

    case 'master-will':
      return (
        <g>
          {/* Torn-out spiral pocket notebook page taped onto the dusty attic gable wall */}
          <g filter="url(#hand-ink)">
            <polygon points={`11,11 ${w - 5},7 ${w - 1},${h - 5} 7,${h - 1}`} fill="rgba(6,5,4,0.48)" />
            <polygon points={`8,8 ${w - 8},4 ${w - 4},${h - 8} 4,${h - 4}`} fill="url(#paper-aged)" stroke={INK} strokeWidth={2.2} />
            <polygon points={`8,8 ${w - 8},4 ${w - 4},${h - 8} 4,${h - 4}`} fill="url(#pat-paper)" />
            {/* Ragged spiral notebook tear notches on left edge */}
            {[22, 36, 50, 64, 78, 92, 106].map((ny) => (
              <circle key={ny} cx={6.5} cy={ny} r={2.3} fill="#2b241c" />
            ))}
            {/* Horizontal center fold crease */}
            <line x1={8} y1={h / 2} x2={w - 5} y2={h / 2 - 2} stroke="rgba(42,32,20,0.28)" strokeWidth={1.4} />
            <polygon points={`${w / 2 - 22},-2 ${w / 2 + 23},-4 ${w / 2 + 21},9 ${w / 2 - 21},10`} fill="url(#paper-tape)" stroke="rgba(20,16,12,0.36)" />
            {[48, 62, 76, 90, 104].map((ly) => (
              <line key={ly} x1={22} y1={ly} x2={w - 20} y2={ly} stroke="#4e4437" strokeWidth={1.2} />
            ))}
          </g>
          <text x={w / 2 + 2} y={32} textAnchor="middle" fontSize={12.2} fontWeight={800} fill="#87221a" fontFamily="Noto Serif KR, serif">
            아내의 마지막 메모
          </text>
          <text x={w / 2 + 2} y={118} textAnchor="middle" fontSize={9.8} fontWeight={700} fill="#2b241d">
            1987. 08. 28 밤
          </text>
        </g>
      )

    case 'leap-dial-seal': {
      const cx = w / 2
      const cy = h / 2 + 8
      return (
        <g>
          {/* Weathered 1987 Korean industrial crimson enamel emergency shutter & police radio override box */}
          <g filter="url(#hand-ink)">
            {/* Steel conduit pipe running down from rafters into box top */}
            <rect x={cx - 8} y={-18} width={16} height={26} fill="url(#steel-gray)" stroke={INK} strokeWidth={2} />
            <rect x={cx - 12} y={2} width={24} height={7} fill="url(#iron-rust)" stroke={INK} strokeWidth={1.4} />
            {/* Heavy hinged crimson enamel box with chipped primer wear */}
            <rect x={6} y={7} width={w - 12} height={h - 13} rx={3.5} fill="url(#steel-enamel-red)" stroke={INK} strokeWidth={3} />
            <rect x={6} y={7} width={w - 12} height={h - 13} fill="url(#pat-grime)" />
            <rect x={w - 22} y={10} width={14} height={h - 19} fill="url(#pat-crosshatch)" opacity={0.45} />
            {/* Chipped enamel scratches showing dark steel primer */}
            <path d="M12,18 L24,14 M14,190 L28,186" stroke="#363a38" strokeWidth={2} />
            {/* Side hinges left & latch clasp right */}
            <rect x={2} y={42} width={7} height={24} fill="url(#steel-gray)" stroke={INK} strokeWidth={1.5} />
            <rect x={2} y={h - 66} width={7} height={24} fill="url(#steel-gray)" stroke={INK} strokeWidth={1.5} />
            <rect x={w - 9} y={cy - 14} width={7} height={32} fill="url(#brass-aged)" stroke={INK} strokeWidth={1.5} />
            {/* Riveted steel nameplate */}
            <rect x={16} y={15} width={w - 32} height={24} fill="#181a19" stroke="#756d5c" strokeWidth={1.5} />
            <Rivet x={22} y={27} r={1.8} />
            <Rivet x={w - 22} y={27} r={1.8} />
            {/* Fluted Bakelite & brass 12-hour rotary dial housing */}
            <circle cx={cx} cy={cy + 8} r={70} fill="#242726" stroke={INK} strokeWidth={2.6} />
            <circle cx={cx} cy={cy + 8} r={64} fill="#151817" stroke="url(#brass-aged)" strokeWidth={3} />
            <circle cx={cx} cy={cy + 8} r={46} fill="none" stroke="rgba(218,200,162,0.36)" strokeDasharray="3 4" />
            {/* Subtle curved glass bezel highlight */}
            <path d={`M${cx - 44},${cy - 34} A58,58 0 0 1 ${cx + 38},${cy - 38}`} fill="none" stroke="rgba(235,228,210,0.22)" strokeWidth={2.5} strokeLinecap="round" />
            <Rivet x={16} y={h - 16} r={2.1} />
            <Rivet x={w - 16} y={h - 16} r={2.1} />
          </g>
          <text x={cx} y={31} textAnchor="middle" fontSize={11} fontWeight={800} fill="#e2c580" fontFamily="Noto Serif KR, serif">
            비상 셔터 · 신고반
          </text>
          {Array.from({ length: 12 }, (_, i) => {
            const ang = (i * 30 - 90) * (Math.PI / 180)
            return (
              <line
                key={i}
                x1={cx + Math.cos(ang) * 51}
                y1={cy + 8 + Math.sin(ang) * 51}
                x2={cx + Math.cos(ang) * 61}
                y2={cy + 8 + Math.sin(ang) * 61}
                stroke="#dcd0b2"
                strokeWidth={i % 3 === 0 ? 2.6 : 1.3}
              />
            )
          })}
          <circle cx={cx} cy={cy + 8} r={10.5} fill={solved ? 'url(#green-led)' : 'url(#red-led)'} stroke={INK} strokeWidth={1.6} />
        </g>
      )
    }
  }
}
