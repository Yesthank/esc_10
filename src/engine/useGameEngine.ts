import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  GAME_META,
  HORROR_EVENTS,
  INTERSTITIAL_BEATS,
  EPILOGUE_BEATS,
  PUZZLE_MAP,
  ROOM_MAP,
  ROOMS,
} from '../game/data'
import { sound } from './audio'
import { evalCondition } from './conditions'
import type {
  DialogLine,
  EffectKind,
  GamePhase,
  HorrorEventSpec,
  PersistedSave,
  RoomId,
  StageObject,
} from './types'

export const SAVE_KEY = 'esc10-1987-save-v2'

export type ActiveModal =
  | null
  | { type: 'examine'; obj: StageObject }
  | { type: 'puzzle'; puzzleId: string }
  | { type: 'journal' }
  | { type: 'dialog'; lines: DialogLine[]; index: number }
  | { type: 'horror'; event: HorrorEventSpec }

export function loadSavedGame(): PersistedSave | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as PersistedSave
    if (parsed.version !== 2 || !ROOM_MAP[parsed.currentRoomId]) return null
    return parsed
  } catch {
    return null
  }
}

export function clearSavedGame() {
  try {
    localStorage.removeItem(SAVE_KEY)
  } catch {
    /* ignore */
  }
}

const ROOM_TENSION: Record<RoomId, number> = {
  'room-workshop': 0,
  'room-ledger': 1,
  'room-cafeteria': 2,
  'room-attic': 3,
}

export function useGameEngine() {
  const [phase, setPhase] = useState<GamePhase>('title')
  const [currentRoomId, setCurrentRoomId] = useState<RoomId>('room-workshop')
  const [visitedRooms, setVisitedRooms] = useState<RoomId[]>(['room-workshop'])
  const [solvedIds, setSolvedIds] = useState<string[]>([])
  const [discoveredClueIds, setDiscoveredClueIds] = useState<string[]>([])
  const [seenDialogs, setSeenDialogs] = useState<string[]>([])
  const [seenHorrorEvents, setSeenHorrorEvents] = useState<string[]>([])
  const [hintsUsed, setHintsUsed] = useState(0)
  const [remainingSec, setRemainingSec] = useState(GAME_META.timeLimitSec)
  const [act2Unlocked, setAct2Unlocked] = useState(false)
  const [modal, setModal] = useState<ActiveModal>(null)
  const [toast, setToast] = useState<{ text: string; key: number } | null>(null)
  const [effect, setEffect] = useState<{ kind: EffectKind; key: number } | null>(null)
  const [beatIndex, setBeatIndex] = useState(0)
  const [muted, setMuted] = useState(false)
  const [highlightMode, setHighlightMode] = useState(false)
  const [hasSave, setHasSave] = useState(() => loadSavedGame() !== null)

  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds])
  const discoveredSet = useMemo(() => new Set(discoveredClueIds), [discoveredClueIds])

  const tensionLevel = useMemo(() => {
    const base = ROOM_TENSION[currentRoomId] ?? 0
    if (modal?.type === 'horror') return Math.min(3, base + 1)
    if (currentRoomId === 'room-cafeteria' && solvedSet.has('p6-music-cylinder')) return 3
    return base
  }, [currentRoomId, modal, solvedSet])

  useEffect(() => {
    sound.setTension(phase === 'playing' ? tensionLevel : 0)
  }, [phase, tensionLevel])

  const triggerEffect = useCallback((kind?: EffectKind) => {
    if (!kind) return
    setEffect({ kind, key: Date.now() + Math.random() })
  }, [])

  const showToast = useCallback((text: string) => {
    setToast({ text, key: Date.now() + Math.random() })
  }, [])

  const triggerHorrorEvent = useCallback(
    (eventId?: string): boolean => {
      if (!eventId) return false
      const ev = HORROR_EVENTS[eventId]
      if (!ev || seenHorrorEvents.includes(eventId)) return false
      setSeenHorrorEvents((prev) => (prev.includes(eventId) ? prev : [...prev, eventId]))
      triggerEffect(ev.effect)
      if (ev.sound === 'knock') sound.playCeilingKnock()
      else if (ev.sound === 'flicker') sound.playHorrorStinger()
      else if (ev.sound === 'static-knock') sound.playRadioStaticKnock()
      else if (ev.sound === 'heartbeat') sound.playHeartbeat(0.22)
      setModal({ type: 'horror', event: ev })
      return true
    },
    [seenHorrorEvents, triggerEffect],
  )

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 3600)
    return () => window.clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (!effect) return
    const t = window.setTimeout(() => setEffect(null), 1600)
    return () => window.clearTimeout(t)
  }, [effect])

  useEffect(() => {
    if (phase !== 'playing') return
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          clearSavedGame()
          setHasSave(false)
          setPhase('fail')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [phase])

  useEffect(() => {
    if (phase === 'epilogue' || phase === 'clear' || phase === 'fail') {
      clearSavedGame()
      setHasSave(false)
      return
    }
    if (phase !== 'playing' || solvedIds.includes('p8-leap-meta')) return
    const payload: PersistedSave = {
      version: 2,
      currentRoomId,
      visitedRooms,
      solvedIds,
      discoveredClueIds,
      seenDialogs,
      seenHorrorEvents,
      hintsUsed,
      remainingSec,
      act2Unlocked,
    }
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload))
      setHasSave(true)
    } catch {
      /* ignore */
    }
  }, [
    phase,
    currentRoomId,
    visitedRooms,
    solvedIds,
    discoveredClueIds,
    seenDialogs,
    seenHorrorEvents,
    hintsUsed,
    remainingSec,
    act2Unlocked,
  ])

  const enterRoom = useCallback(
    (roomId: RoomId, skipDialog = false) => {
      const room = ROOM_MAP[roomId]
      if (!room) return
      setToast(null)
      setCurrentRoomId(roomId)
      setVisitedRooms((prev) => (prev.includes(roomId) ? prev : [...prev, roomId]))
      if (room.entryEffect) triggerEffect(room.entryEffect)
      if (!skipDialog && room.entryDialog.length > 0) {
        setSeenDialogs((prev) => {
          if (prev.includes(roomId)) return prev
          setModal({ type: 'dialog', lines: room.entryDialog, index: 0 })
          return [...prev, roomId]
        })
      }
    },
    [triggerEffect],
  )

  const startNewGame = useCallback(() => {
    clearSavedGame()
    setHasSave(false)
    setSolvedIds([])
    setDiscoveredClueIds([])
    setSeenDialogs([])
    setSeenHorrorEvents([])
    setHintsUsed(0)
    setRemainingSec(GAME_META.timeLimitSec)
    setAct2Unlocked(false)
    setModal(null)
    setToast(null)
    setPhase('playing')
    sound.playClick(580)
    sound.startAmbience()
    enterRoom('room-workshop')
  }, [enterRoom])

  const resumeSavedGame = useCallback(() => {
    const saved = loadSavedGame()
    if (!saved) {
      startNewGame()
      return
    }
    setCurrentRoomId(saved.currentRoomId)
    setVisitedRooms(saved.visitedRooms)
    setSolvedIds(saved.solvedIds)
    setDiscoveredClueIds(saved.discoveredClueIds)
    setSeenDialogs(saved.seenDialogs)
    setSeenHorrorEvents(saved.seenHorrorEvents ?? [])
    setHintsUsed(saved.hintsUsed)
    setRemainingSec(saved.remainingSec)
    setAct2Unlocked(saved.act2Unlocked)
    setModal(null)
    setToast(null)
    setPhase('playing')
    sound.playClick(620)
    sound.startAmbience()
  }, [startNewGame])

  const returnToTitle = useCallback(() => {
    setModal(null)
    setToast(null)
    setPhase('title')
    sound.stopAmbience()
  }, [])

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev
      sound.setMuted(next)
      return next
    })
  }, [])

  const toggleHighlight = useCallback(() => {
    sound.playClick(680)
    setHighlightMode((prev) => !prev)
  }, [])

  const currentRoom = ROOM_MAP[currentRoomId]

  const visibleObjects = useMemo(() => {
    const ctx = { solvedIds: solvedSet, discoveredClueIds: discoveredSet }
    return currentRoom.objects.filter((obj) => evalCondition(obj.visibleWhen, ctx))
  }, [currentRoom, solvedSet, discoveredSet])

  const onObjectClick = useCallback(
    (obj: StageObject) => {
      const ctx = { solvedIds: solvedSet, discoveredClueIds: discoveredSet }
      const isActive = evalCondition(obj.activeWhen, ctx)

      if (obj.action.type === 'examine') {
        sound.playClick(540)
        const clueId = obj.action.clueId
        setDiscoveredClueIds((prev) => (prev.includes(clueId) ? prev : [...prev, clueId]))
        setModal({ type: 'examine', obj })
        return
      }

      if (obj.action.type === 'puzzle') {
        if (solvedSet.has(obj.action.puzzleId)) {
          sound.playClick(760)
          showToast('이미 풀어 둔 잠금장치다.')
          return
        }
        if (!isActive) {
          sound.playError()
          showToast(obj.action.lockedToast ?? '아직 손댈 수 없다. 주변 단서를 먼저 살펴보자.')
          return
        }
        sound.playClick(500)
        setModal({ type: 'puzzle', puzzleId: obj.action.puzzleId })
        return
      }

      if (obj.action.type === 'move') {
        if (!isActive) {
          sound.playError()
          showToast(obj.action.lockedToast ?? '굳게 닫혀 있다. 이 방의 잠금을 먼저 풀어야 한다.')
          return
        }
        if (obj.action.triggerInterstitial && !act2Unlocked) {
          sound.playHorrorStinger()
          setAct2Unlocked(true)
          setBeatIndex(0)
          setModal(null)
          setToast(null)
          setPhase('interstitial')
          return
        }
        sound.playClick(460)
        enterRoom(obj.action.targetRoomId)
      }
    },
    [solvedSet, discoveredSet, showToast, act2Unlocked, enterRoom],
  )

  const onMapJump = useCallback(
    (roomId: RoomId) => {
      if (roomId === currentRoomId) return
      if (!visitedRooms.includes(roomId)) {
        sound.playError()
        showToast('아직 들어가지 못한 구역이다.')
        return
      }
      if (act2Unlocked && ROOM_MAP[roomId].act === 1 && currentRoomId === 'room-attic') {
        sound.playError()
        showToast('사다리가 아래로 밀려 내려갔다. 이전 단서는 수첩에서 언제든 꺼내 볼 수 있다.')
        return
      }
      sound.playClick(480)
      enterRoom(roomId, true)
    },
    [currentRoomId, visitedRooms, act2Unlocked, showToast, enterRoom],
  )

  const onPuzzleSolved = useCallback(
    (puzzleId: string) => {
      const pz = PUZZLE_MAP[puzzleId]
      if (!pz) return
      setSolvedIds((prev) => (prev.includes(puzzleId) ? prev : [...prev, puzzleId]))
      if (pz.reward.unlockClueId) {
        const unlocked = pz.reward.unlockClueId
        setDiscoveredClueIds((prev) => (prev.includes(unlocked) ? prev : [...prev, unlocked]))
      }
      setModal(null)
      showToast(pz.reward.toast)

      const firedHorror = triggerHorrorEvent(pz.reward.horrorEventId)
      if (!firedHorror) {
        sound.playSolveChime()
        if (pz.reward.effect) triggerEffect(pz.reward.effect)
      }

      if (pz.reward.triggersEpilogue) {
        clearSavedGame()
        setHasSave(false)
        window.setTimeout(() => {
          sound.playMidnightBell()
          setBeatIndex(0)
          setPhase('epilogue')
        }, 900)
      }
    },
    [triggerEffect, showToast, triggerHorrorEvent],
  )

  const onUseHint = useCallback(() => {
    setHintsUsed((n) => n + 1)
  }, [])

  const advanceDialog = useCallback(() => {
    sound.playClick(520)
    setModal((prev) => {
      if (!prev || prev.type !== 'dialog') return prev
      if (prev.index + 1 < prev.lines.length) {
        return { ...prev, index: prev.index + 1 }
      }
      return null
    })
  }, [])

  const advanceStoryBeat = useCallback(() => {
    sound.playClick(560)
    if (phase === 'interstitial') {
      if (beatIndex + 1 < INTERSTITIAL_BEATS.length) {
        setBeatIndex((i) => i + 1)
      } else {
        setPhase('playing')
        enterRoom('room-attic')
      }
    } else if (phase === 'epilogue') {
      if (beatIndex + 1 < EPILOGUE_BEATS.length) {
        setBeatIndex((i) => i + 1)
      } else {
        setPhase('clear')
      }
    }
  }, [phase, beatIndex, enterRoom])

  const openJournal = useCallback(() => {
    sound.playClick(600)
    setModal({ type: 'journal' })
  }, [])

  const closeModal = useCallback(() => {
    sound.playClick(420)
    if (modal?.type === 'examine' && modal.obj.action.type === 'examine' && modal.obj.action.horrorOnCloseId) {
      const hid = modal.obj.action.horrorOnCloseId
      setModal(null)
      triggerHorrorEvent(hid)
      return
    }
    setModal(null)
  }, [modal, triggerHorrorEvent])

  const totalPuzzles = Object.keys(PUZZLE_MAP).length
  const elapsedSec = GAME_META.timeLimitSec - remainingSec

  return {
    phase,
    rooms: ROOMS,
    currentRoom,
    currentRoomId,
    visitedRooms,
    solvedIds,
    solvedSet,
    discoveredClueIds,
    discoveredSet,
    hintsUsed,
    remainingSec,
    elapsedSec,
    totalPuzzles,
    act2Unlocked,
    tensionLevel,
    modal,
    toast,
    effect,
    beatIndex,
    muted,
    highlightMode,
    hasSave,
    visibleObjects,
    startNewGame,
    resumeSavedGame,
    returnToTitle,
    toggleMute,
    toggleHighlight,
    onObjectClick,
    onMapJump,
    onPuzzleSolved,
    onUseHint,
    advanceDialog,
    advanceStoryBeat,
    openJournal,
    closeModal,
    dismissToast: () => setToast(null),
  }
}
