import {
  CasefileRail,
  ClearScreen,
  DialogOverlay,
  EffectLayer,
  ExamineModal,
  FailScreen,
  HorrorEventModal,
  JournalModal,
  StoryScreen,
  TitleScreen,
} from './components/Chrome'
import { PuzzleModal } from './components/PuzzleModal'
import { RoomStage } from './components/RoomStage'
import { useGameEngine } from './engine/useGameEngine'
import { EPILOGUE_BEATS, INTERSTITIAL_BEATS, PUZZLE_MAP } from './game/data'

export default function App() {
  const g = useGameEngine()

  if (g.phase === 'title') {
    return (
      <TitleScreen
        hasSave={g.hasSave}
        onStart={g.startNewGame}
        onResume={g.resumeSavedGame}
      />
    )
  }

  if (g.phase === 'interstitial') {
    const beat = INTERSTITIAL_BEATS[g.beatIndex] ?? INTERSTITIAL_BEATS[0]
    return (
      <StoryScreen
        beat={beat}
        step={g.beatIndex}
        total={INTERSTITIAL_BEATS.length}
        variant="interstitial"
        onNext={g.advanceStoryBeat}
      />
    )
  }

  if (g.phase === 'epilogue') {
    const beat = EPILOGUE_BEATS[g.beatIndex] ?? EPILOGUE_BEATS[0]
    return (
      <StoryScreen
        beat={beat}
        step={g.beatIndex}
        total={EPILOGUE_BEATS.length}
        variant="epilogue"
        onNext={g.advanceStoryBeat}
      />
    )
  }

  if (g.phase === 'clear') {
    return (
      <ClearScreen
        elapsedSec={g.elapsedSec}
        hintsUsed={g.hintsUsed}
        onRestart={g.startNewGame}
      />
    )
  }

  if (g.phase === 'fail') {
    return <FailScreen onRestart={g.startNewGame} />
  }

  const activePuzzle =
    g.modal?.type === 'puzzle' ? PUZZLE_MAP[g.modal.puzzleId] ?? null : null

  return (
    <div
      className={`binder-shell binder-shell--t${g.tensionLevel}${
        g.effect?.kind === 'shake' || g.effect?.kind === 'blackout' ? ' binder-shell--quake' : ''
      }`}
    >
      <main className="stage-host">
        {/* Minimal floating corner location tag — leaves 100% of room unobstructed */}
        <div className="room-tag" aria-live="polite">
          <span className="room-tag__fl">{g.currentRoom.floorLabel}</span>
          <span className="room-tag__name">{g.currentRoom.name}</span>
        </div>

        <RoomStage
          room={g.currentRoom}
          objects={g.visibleObjects}
          solvedSet={g.solvedSet}
          discoveredSet={g.discoveredSet}
          highlightMode={g.highlightMode}
          tensionLevel={g.tensionLevel}
          onObjectClick={g.onObjectClick}
        />

        {/* Subtle 1987 analog documentary film grain & peripheral heartbeat vignette */}
        <div className={`stage-grain stage-grain--t${g.tensionLevel}`} aria-hidden="true" />

        {g.toast && (
          <div key={g.toast.key} className="toast" role="status" onClick={g.dismissToast}>
            {g.toast.text}
          </div>
        )}
      </main>

      <CasefileRail
        rooms={g.rooms}
        currentRoomId={g.currentRoomId}
        visitedRooms={g.visitedRooms}
        solvedCount={g.solvedIds.length}
        totalPuzzles={g.totalPuzzles}
        discoveredCount={g.discoveredClueIds.length}
        remainingSec={g.remainingSec}
        act2Unlocked={g.act2Unlocked}
        tensionLevel={g.tensionLevel}
        muted={g.muted}
        highlightMode={g.highlightMode}
        onOpenJournal={g.openJournal}
        onJump={g.onMapJump}
        onToggleHighlight={g.toggleHighlight}
        onToggleMute={g.toggleMute}
        onExit={g.returnToTitle}
      />

      <EffectLayer effect={g.effect} />

      {g.modal?.type === 'dialog' && (
        <DialogOverlay
          lines={g.modal.lines}
          index={g.modal.index}
          onNext={g.advanceDialog}
        />
      )}

      {g.modal?.type === 'horror' && (
        <HorrorEventModal event={g.modal.event} onDismiss={g.closeModal} />
      )}

      {g.modal?.type === 'examine' && (
        <ExamineModal obj={g.modal.obj} onClose={g.closeModal} />
      )}

      {activePuzzle && (
        <PuzzleModal
          puzzle={activePuzzle}
          onSolve={g.onPuzzleSolved}
          onUseHint={g.onUseHint}
          onClose={g.closeModal}
        />
      )}

      {g.modal?.type === 'journal' && (
        <JournalModal
          discoveredClueIds={g.discoveredClueIds}
          onClose={g.closeModal}
        />
      )}
    </div>
  )
}
