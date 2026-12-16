import { assetUrl } from '../engine/conditions'
import type {
  DialogLine,
  EffectKind,
  HorrorEventSpec,
  RoomId,
  RoomSpec,
  StageObject,
  StoryBeat,
} from '../engine/types'
import { CLUE_MAP, GAME_META, ROOM_MAP } from '../game/data'
import { ClueVisual } from './ClueVisual'

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

const TENSION_LABELS = ['정적', '이상음', '천장음', '긴급']

/** Brand-new 1987 Manila Casefile Binder Spine (replaces legacy top HUD + bottom deckbar!) */
export function CasefileRail({
  rooms,
  currentRoomId,
  visitedRooms,
  solvedCount,
  totalPuzzles,
  discoveredCount,
  remainingSec,
  act2Unlocked,
  tensionLevel,
  muted,
  highlightMode,
  onOpenJournal,
  onJump,
  onToggleHighlight,
  onToggleMute,
  onExit,
}: {
  rooms: RoomSpec[]
  currentRoomId: RoomId
  visitedRooms: RoomId[]
  solvedCount: number
  totalPuzzles: number
  discoveredCount: number
  remainingSec: number
  act2Unlocked: boolean
  tensionLevel: number
  muted: boolean
  highlightMode: boolean
  onOpenJournal: () => void
  onJump: (id: RoomId) => void
  onToggleHighlight: () => void
  onToggleMute: () => void
  onExit: () => void
}) {
  return (
    <aside className="binder-rail" aria-label="1987 현장 기록철 및 층 이동">
      {/* 1987 Amber LCD Wristwatch Timer + Live Threat Indicator + 2x4 Evidence Pips */}
      <div className="watch-unit">
        <span className="watch-unit__date">87.08.29</span>
        <span className={`watch-unit__lcd${remainingSec <= 300 ? ' low' : ''}`}>
          {fmtTime(remainingSec)}
        </span>
        <div className={`watch-unit__status watch-unit__status--t${tensionLevel}`}>
          <i className="watch-unit__dot" aria-hidden="true" />
          <span>{TENSION_LABELS[tensionLevel] ?? '정적'}</span>
        </div>
        <div className="watch-unit__pips" aria-label={`진행도 ${solvedCount}/${totalPuzzles}`}>
          {Array.from({ length: totalPuzzles }, (_, i) => (
            <i key={i} className={i < solvedCount ? 'on' : ''} />
          ))}
        </div>
      </div>

      {/* Physical Manila Folder Floor Tabs */}
      <nav className="folder-tabs" aria-label="공장 구역 이동">
        {rooms.map((r) => {
          const seen = visitedRooms.includes(r.id)
          const here = r.id === currentRoomId
          const sealedBack = act2Unlocked && currentRoomId === 'room-attic' && r.act === 1
          return (
            <button
              key={r.id}
              type="button"
              disabled={!seen || here}
              className={`folder-tab${here ? ' here' : ''}${seen ? ' seen' : ''}${
                sealedBack ? ' sealed' : ''
              }`}
              onClick={() => onJump(r.id)}
            >
              <span className="folder-tab__fl">{r.floorLabel}</span>
              <span className="folder-tab__name">{seen ? r.name.split(' ').pop() : '잠김'}</span>
            </button>
          )
        })}
      </nav>

      {/* Crimson-Stamped Evidence Notebook + Tactile Utility Switches */}
      <div className="binder-tools">
        <button type="button" className="notebook-tab" onClick={onOpenJournal}>
          <span className="notebook-tab__label">수첩</span>
          <em className="notebook-tab__badge">{discoveredCount}</em>
        </button>

        <div className="tool-row">
          <button
            type="button"
            className={`tool-btn${highlightMode ? ' on' : ''}`}
            onClick={onToggleHighlight}
            title="손전등 탐색 강조"
            aria-label="손전등 탐색 강조"
          >
            🔦
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={onToggleMute}
            title={muted ? '소리 켜기' : '소리 끄기'}
            aria-label={muted ? '소리 켜기' : '소리 끄기'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </div>

        <button type="button" className="tool-exit" onClick={onExit}>
          처음으로
        </button>
      </div>
    </aside>
  )
}

/** Tactile 1987 Aged Newsprint Evidence Sheet Modal */
export function ExamineModal({ obj, onClose }: { obj: StageObject; onClose: () => void }) {
  if (obj.action.type !== 'examine') return null
  const clue = CLUE_MAP[obj.action.clueId]
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="paper-modal modal--examine"
        role="dialog"
        aria-modal="true"
        aria-labelledby="examine-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="paper-modal__tape" aria-hidden="true" />
        <div className="paper-modal__head">
          <span className="paper-modal__stamp">현장 기록</span>
          <span className="paper-modal__date">1987-08-29</span>
          <button type="button" className="paper-modal__close" aria-label="닫기" onClick={onClose}>
            ✕
          </button>
        </div>
        <h2 id="examine-title" className="paper-modal__title">
          {obj.action.title}
        </h2>
        <p className="paper-modal__body">{obj.action.body}</p>
        {obj.action.epigraph && (
          <blockquote className="paper-epigraph">
            <p>“{obj.action.epigraph.quote}”</p>
            <cite>— {obj.action.epigraph.source}</cite>
          </blockquote>
        )}
        {clue && <ClueVisual variant={clue.variant} />}
        <div className="paper-modal__foot">
          <span className="paper-modal__saved">✓ 수첩에 자동으로 옮겨 적었다</span>
          <button type="button" className="btn-paper" onClick={onClose}>
            덮기
          </button>
        </div>
      </div>
    </div>
  )
}

export function JournalModal({
  discoveredClueIds,
  onClose,
}: {
  discoveredClueIds: string[]
  onClose: () => void
}) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="paper-modal paper-modal--journal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="journal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="paper-modal__head">
          <span className="paper-modal__stamp">수첩 기록철</span>
          <span className="paper-modal__date">{discoveredClueIds.length}건 기록됨</span>
          <button type="button" className="paper-modal__close" aria-label="닫기" onClick={onClose}>
            ✕
          </button>
        </div>
        <h2 id="journal-title" className="paper-modal__title">
          현장 수첩
        </h2>
        {discoveredClueIds.length === 0 ? (
          <p className="journal__empty">
            아직 적어 둔 단서가 없다. 방 안의 쪽지나 장비를 눌러 확인해 보자.
          </p>
        ) : (
          <div className="journal__list">
            {discoveredClueIds.map((cid) => {
              const clue = CLUE_MAP[cid]
              if (!clue) return null
              const room = ROOM_MAP[clue.roomId]
              return (
                <section key={cid} className="journal__entry">
                  <header className="journal__head">
                    <span className="journal__badge">
                      {room.floorLabel} · {room.name}
                    </span>
                    <h3>{clue.title}</h3>
                  </header>
                  <p className="journal__summary">{clue.summary}</p>
                  <ClueVisual variant={clue.variant} />
                </section>
              )
            })}
          </div>
        )}
        <div className="paper-modal__foot">
          <span />
          <button type="button" className="btn-paper" onClick={onClose}>
            수첩 덮기
          </button>
        </div>
      </div>
    </div>
  )
}

export function DialogOverlay({
  lines,
  index,
  onNext,
}: {
  lines: DialogLine[]
  index: number
  onNext: () => void
}) {
  const cur = lines[index]
  if (!cur) return null
  return (
    <div className="dialog-overlay" onClick={onNext}>
      <div className="dialog" role="dialog" aria-modal="true">
        <div className="dialog__speaker">{cur.speaker}</div>
        <p className="dialog__text">{cur.text}</p>
        <div className="dialog__footer">
          <span className="dialog__progress">
            {index + 1} / {lines.length}
          </span>
          <span className="dialog__next">클릭하여 계속 ▸</span>
        </div>
      </div>
    </div>
  )
}

export function StoryScreen({
  beat,
  step,
  total,
  variant,
  onNext,
}: {
  beat: StoryBeat
  step: number
  total: number
  variant: 'interstitial' | 'epilogue'
  onNext: () => void
}) {
  return (
    <div className={`story-screen story-screen--${variant}`} onClick={onNext}>
      <img className="story-screen__art" src={assetUrl(beat.image)} alt="" />
      <div className="story-screen__scrim" />
      <div className="story-screen__body">
        <span className="story-screen__kicker">{beat.kicker}</span>
        <h2 className="story-screen__title">{beat.title}</h2>
        <p className="story-screen__text">{beat.text}</p>
        <span className="story-screen__next">
          {step + 1 < total ? '다음 장면 ▸' : variant === 'interstitial' ? '천장 다락으로 올라가기 ▸' : '사건 기록 보기 ▸'}
        </span>
      </div>
    </div>
  )
}

/** Asymmetric 1987 Documentary-Noir Poster Title Screen (NO centered glass card!) */
export function TitleScreen({
  hasSave,
  onStart,
  onResume,
}: {
  hasSave: boolean
  onStart: () => void
  onResume: () => void
}) {
  return (
    <div className="noir-title screen--title">
      <img className="noir-title__art" src={assetUrl('art/title-hero.jpg')} alt="" />
      <div className="noir-title__scrim" />
      <div className="noir-title__col">
        <div className="noir-title__stamp">CASE 87-0829 · 경기도 용인 외곽</div>
        <span className="noir-title__en">{GAME_META.englishTitle}</span>
        <h1 className="noir-title__h1">{GAME_META.title}</h1>
        <p className="noir-title__sub">{GAME_META.subtitle}</p>
        <div className="noir-title__rule" />
        <p className="noir-title__desc">{GAME_META.description}</p>
        <div className="noir-title__actions">
          <button type="button" className="btn-noir btn-noir--primary" onClick={onStart}>
            공장 안으로 들어가기
          </button>
          {hasSave && (
            <button type="button" className="btn-noir btn-noir--resume btn--resume" onClick={onResume}>
              이어서 조사하기
            </button>
          )}
        </div>
        <p className="noir-title__credit">
          {GAME_META.credit} · 4개 밀폐 구역 · 8개 장치 · 제한 시간 50분
        </p>
      </div>
    </div>
  )
}

export function ClearScreen({
  elapsedSec,
  hintsUsed,
  onRestart,
}: {
  elapsedSec: number
  hintsUsed: number
  onRestart: () => void
}) {
  return (
    <div className="noir-title noir-title--clear screen--clear">
      <img className="noir-title__art" src={assetUrl('art/clear-dawn.jpg')} alt="" />
      <div className="noir-title__scrim noir-title__scrim--clear" />
      <div className="noir-title__col">
        <div className="noir-title__stamp noir-title__stamp--ok">1987. 08. 29 · 셔터 개방 · 경찰 출동</div>
        <div className="clear-answer">
          {['구', '조', '요', '청'].map((ch, idx) => (
            <span key={idx} className="clear-answer__tile" style={{ animationDelay: `${idx * 0.14}s` }}>
              {ch}
            </span>
          ))}
        </div>
        <h2 className="noir-title__h1">침묵의 4박 5일이 세상에 드러났다</h2>
        <p className="noir-title__desc">
          굳게 닫혀 있던 용인 공장의 철제 셔터가 열리고, 새벽 안개를 뚫고 경찰 순찰차와 구급차가 마당으로 들어섰다. 천장 다락에 가려져 있던 서른두 명의 흔적은 그렇게 수면 위로 떠올랐다.
        </p>
        <div className="clear-stats">
          <div>
            <span>소요 시간</span>
            <strong>{fmtTime(elapsedSec)}</strong>
          </div>
          <div>
            <span>힌트 열람</span>
            <strong>{hintsUsed}회</strong>
          </div>
          <div>
            <span>해제 장치</span>
            <strong>8 / 8</strong>
          </div>
        </div>
        <button type="button" className="btn-noir btn-noir--primary" onClick={onRestart}>
          처음부터 다시 진행
        </button>
      </div>
    </div>
  )
}

export function FailScreen({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="noir-title screen--fail">
      <img className="noir-title__art" src={assetUrl('art/title-hero.jpg')} alt="" />
      <div className="noir-title__scrim" />
      <div className="noir-title__col">
        <div className="noir-title__stamp">TIME OVER · 1987. 08. 29</div>
        <h2 className="noir-title__h1">셔터는 끝내 열리지 않았다</h2>
        <p className="noir-title__desc">
          제한 시간 50분이 지나 공장 안의 손전등마저 꺼지고 말았다. 1층 작업실부터 다시 단서를 모아 천장의 비밀을 밝혀 보자.
        </p>
        <button type="button" className="btn-noir btn-noir--primary" onClick={onRestart}>
          다시 들어가기
        </button>
      </div>
    </div>
  )
}

export function HorrorEventModal({
  event,
  onDismiss,
}: {
  event: HorrorEventSpec
  onDismiss: () => void
}) {
  const cueText =
    event.sound === 'knock'
      ? '쿵 · · · 쿵 · · · 쿵'
      : event.sound === 'static-knock'
        ? '치직 — 톡 · 톡 · 톡'
        : event.sound === 'heartbeat'
          ? '두근 · · · 두근'
          : '파지직 — 정전 발생'

  if (event.image) {
    return (
      <div
        className={`horror-overlay horror-overlay--cinema horror-overlay--${event.panelAlign ?? 'left'}`}
        data-horror-id={event.id}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="horror-title"
      >
        <img className="horror-cinema__art" src={assetUrl(event.image)} alt="" />
        <div className="horror-cinema__vignette" aria-hidden="true" />
        <div className="horror-cinema__scanlines" aria-hidden="true" />
        <div className="horror-cinema__rec" aria-hidden="true">
          <i /> {event.timestamp}
        </div>
        <div className="horror-cinema__panel">
          <div className="horror-cinema__meta">
            <span className="horror-cinema__cue">{cueText}</span>
            <span className="horror-cinema__loc">{event.location}</span>
          </div>
          <h2 id="horror-title" className="horror-cinema__title">
            {event.title}
          </h2>
          <div className="horror-cinema__lines">
            {event.lines.map((line, idx) => (
              <p key={idx}>{line}</p>
            ))}
          </div>
          <button type="button" className="btn-horror" onClick={onDismiss}>
            {event.dismissLabel}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="horror-overlay horror-overlay--flash"
      data-horror-id={event.id}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="horror-title"
    >
      <div className="horror-card">
        <div className="horror-card__top">
          <span className="horror-card__rec">
            <i /> {event.timestamp}
          </span>
          <span className="horror-card__cue">{cueText}</span>
        </div>
        <h2 id="horror-title" className="horror-card__title">
          {event.title}
        </h2>
        <div className="horror-card__lines">
          {event.lines.map((line, idx) => (
            <p key={idx}>{line}</p>
          ))}
        </div>
        <button type="button" className="btn-horror" onClick={onDismiss}>
          {event.dismissLabel}
        </button>
      </div>
    </div>
  )
}

export function EffectLayer({ effect }: { effect: { kind: EffectKind; key: number } | null }) {
  if (!effect || effect.kind === 'shake') return null
  return <div key={effect.key} className={`fx fx--${effect.kind}`} aria-hidden="true" />
}
