export const STAGE_W = 1600
export const STAGE_H = 900

export type RoomId = 'room-workshop' | 'room-ledger' | 'room-cafeteria' | 'room-attic'

export type EffectKind = 'flicker' | 'blackout' | 'lightning' | 'shake' | 'crimson-pulse'

export type HorrorSoundCue = 'knock' | 'flicker' | 'static-knock' | 'heartbeat'

export interface HorrorEventSpec {
  id: string
  timestamp: string
  location: string
  title: string
  lines: string[]
  image?: string
  panelAlign?: 'left' | 'right'
  effect: EffectKind
  sound: HorrorSoundCue
  dismissLabel: string
}

export type Condition =
  | { solved: string }
  | { notSolved: string }
  | { discovered: string }
  | { all: Condition[] }

export interface Epigraph {
  quote: string
  source: string
}

export interface DialogLine {
  speaker: string
  text: string
}

export type ObjectSurface = 'wall' | 'table' | 'floor' | 'arch' | 'pedestal' | 'hanging'

export type ObjectArtKey =
  | 'pendulum-rack'
  | 'sqrt-plaque'
  | 'workshop-journal'
  | 'pendulum-safe'
  | 'gear-blueprint'
  | 'gear-panel'
  | 'workshop-door'
  | 'prism-chart'
  | 'optics-table'
  | 'projection-frames'
  | 'syllable-tablet'
  | 'planetarium-seal'
  | 'planetarium-door'
  | 'brass-mobile'
  | 'torque-memo'
  | 'mobile-vault'
  | 'music-rules'
  | 'music-cylinder'
  | 'belfry-gate'
  | 'dome-plaque'
  | 'astrolabe-pedestal'
  | 'master-will'
  | 'leap-dial-seal'

export type HotspotAction =
  | {
      type: 'examine'
      clueId: string
      title: string
      body: string
      epigraph?: Epigraph
      horrorOnCloseId?: string
    }
  | {
      type: 'puzzle'
      puzzleId: string
      lockedToast?: string
    }
  | {
      type: 'move'
      targetRoomId: RoomId
      lockedToast?: string
      triggerInterstitial?: boolean
    }

export interface StageObject {
  id: string
  label: string
  x: number
  y: number
  w: number
  h: number
  surface: ObjectSurface
  art: ObjectArtKey
  visibleWhen?: Condition
  activeWhen?: Condition
  action: HotspotAction
}

export interface RoomSpec {
  id: RoomId
  floorLabel: string
  name: string
  subtitle: string
  background: string
  accent: string
  act: 1 | 2
  darkness: number
  ambientMood: 'rain' | 'hum' | 'flicker' | 'suffocate'
  entryEffect?: EffectKind
  entryDialog: DialogLine[]
  objects: StageObject[]
}

export interface PuzzleReward {
  toast: string
  effect?: EffectKind
  unlockClueId?: string
  horrorEventId?: string
  triggersEpilogue?: boolean
}

export interface BasePuzzle {
  id: string
  roomId: RoomId
  title: string
  subtitle: string
  hints: [string, string]
  reward: PuzzleReward
}

export interface DialPuzzle extends BasePuzzle {
  kind: 'dial'
  digits: number
  answer: string
  slotLabels: string[]
}

export interface GearWheelSpec {
  id: string
  label: string
  teeth: number
  relation: string
}

export interface GearTrainPuzzle extends BasePuzzle {
  kind: 'gear-train'
  driverTeeth: number
  driverDir: 'R' | 'L'
  driverTurns: number
  wheels: GearWheelSpec[]
  answer: Array<{ dir: 'R' | 'L'; turns: number }>
}

export interface OpticsMirrorSlot {
  id: string
  x: number
  y: number
  initial: '/' | '\\'
  solution: '/' | '\\'
}

export interface OpticsPuzzle extends BasePuzzle {
  kind: 'optics'
  cols: number
  rows: number
  emitters: Array<{ color: 'red' | 'blue'; x: number; y: number; dir: 'R' | 'L' | 'U' | 'D' }>
  gems: Array<{ color: 'red' | 'blue'; x: number; y: number; label: string }>
  pillars: Array<{ x: number; y: number }>
  goal: { x: number; y: number }
  mirrors: OpticsMirrorSlot[]
}

export interface KoreanSlatePuzzle extends BasePuzzle {
  kind: 'korean-slate'
  answer: string
  decoys: string[]
  embeddedClueId?: string
}

export interface MusicBoxPuzzle extends BasePuzzle {
  kind: 'music-box'
  notes: string[]
  freqs: number[]
  brokenIndex: number
  answer: number[]
}

export interface AstrolabePuzzle extends BasePuzzle {
  kind: 'astrolabe'
  rings: [number[], number[], number[]]
  ringNames: [string, string, string]
  targets: Array<{ sector: number; clockLabel: string; target: number }>
  solution: [number, number, number]
}

export type PuzzleSpec =
  | DialPuzzle
  | GearTrainPuzzle
  | OpticsPuzzle
  | KoreanSlatePuzzle
  | MusicBoxPuzzle
  | AstrolabePuzzle

export interface ClueSpec {
  id: string
  roomId: RoomId
  title: string
  summary: string
  epigraph?: Epigraph
  variant:
    | 'pendulum-rack'
    | 'sqrt-plaque'
    | 'workshop-journal'
    | 'gear-blueprint'
    | 'prism-chart'
    | 'projection-frames'
    | 'syllable-tablet'
    | 'brass-mobile'
    | 'torque-memo'
    | 'music-rules'
    | 'dome-plaque'
    | 'master-will'
    | 'leap-dial'
}

export interface StoryBeat {
  kicker: string
  title: string
  text: string
  image: string
}

export type GamePhase = 'title' | 'playing' | 'interstitial' | 'epilogue' | 'clear' | 'fail'

export interface PersistedSave {
  version: 2
  currentRoomId: RoomId
  visitedRooms: RoomId[]
  solvedIds: string[]
  discoveredClueIds: string[]
  seenDialogs: string[]
  seenHorrorEvents?: string[]
  hintsUsed: number
  remainingSec: number
  act2Unlocked: boolean
}
