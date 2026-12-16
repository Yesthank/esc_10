import type { JSX } from 'react'
import { LEAP_DIAL_HOURS } from '../game/data'
import type { ClueSpec } from '../engine/types'
import { gearPath } from './RoomObjectArt'

export function ClueVisual({ variant }: { variant: ClueSpec['variant'] }): JSX.Element {
  switch (variant) {
    case 'pendulum-rack': {
      const items = [
        { id: 'A', len: 9, rod: 96, dur: '3s' },
        { id: 'B', len: 4, rod: 60, dur: '2s' },
        { id: 'C', len: 16, rod: 126, dur: '4s' },
        { id: 'D', len: 36, rod: 166, dur: '6s' },
      ]
      return (
        <div className="clue-sheet clue-sheet--diagram">
          <svg viewBox="0 0 380 230" className="clue-svg">
            <rect x={10} y={10} width={360} height={24} rx={3} fill="#3a3d39" stroke="#181612" strokeWidth={1.5} />
            {items.map((p, idx) => {
              const cx = 62 + idx * 85
              return (
                <g key={p.id}>
                  <text x={cx} y={26} textAnchor="middle" fontSize={13} fontWeight={800} fill="#f2ead7" fontFamily="IBM Plex Mono, monospace">
                    추 {p.id}
                  </text>
                  <g className="pendulum-swing" style={{ transformOrigin: `${cx}px 34px`, animationDuration: p.dur }}>
                    <rect x={cx - 1.4} y={34} width={2.8} height={p.rod} fill="#5e4b34" />
                    <circle cx={cx} cy={34 + p.rod} r={18} fill="#8a4f26" stroke="#181612" strokeWidth={1.8} />
                    <text x={cx} y={39 + p.rod} textAnchor="middle" fontSize={13} fontWeight={800} fill="#f7edda" fontFamily="IBM Plex Mono, monospace">
                      {p.len}
                    </text>
                  </g>
                </g>
              )
            })}
          </svg>
          <p className="clue-caption">추에 적힌 숫자는 줄 길이 눈금(L)이며, 각 추는 실제 주기 비율대로 흔들린다.</p>
        </div>
      )
    }

    case 'sqrt-plaque':
      return (
        <div className="clue-sheet">
          <div className="sheet-stamp">칠기 건조 주기표</div>
          <div className="sheet-formula">왕복 시간 T(초) = √L</div>
          <div className="sheet-grid">
            {[
              ['1칸', '1초'],
              ['4칸', '2초'],
              ['9칸', '3초'],
              ['16칸', '4초'],
              ['25칸', '5초'],
              ['36칸', '6초'],
            ].map(([l, t]) => (
              <div key={l} className="sheet-cell">
                <span>줄 길이 {l}</span>
                <strong>{t}</strong>
              </div>
            ))}
          </div>
        </div>
      )

    case 'workshop-journal':
      return (
        <div className="clue-sheet clue-sheet--ruled">
          <div className="sheet-stamp">1987. 08. 25 작업반장 점검부</div>
          <p className="sheet-prose">
            정각 <strong>0초</strong>에 건조추 <strong>A, B, C, D</strong>를 동시에 놓았다.
            <br />
            각 추는 한 번 왕복할 때마다 뒤편 눈금 판을 한 번 건드린다.
          </p>
          <div className="sheet-callout">
            기준 시간: <strong>정확히 12초 동안</strong> 각 추가 왕복한 횟수 (12 ÷ 왕복 시간)
            <br />
            철제 서류함 번호 순서: <strong>A · B · C · D</strong>
          </div>
        </div>
      )

    case 'gear-blueprint':
      return (
        <div className="clue-sheet clue-sheet--blueprint">
          <svg viewBox="0 0 420 190" className="clue-svg">
            <path d={gearPath(58, 92, 36, 30, 12)} fill="rgba(218,86,74,0.22)" stroke="#f2938a" strokeWidth={2} />
            <text x={58} y={88} textAnchor="middle" fontSize={13} fontWeight={800} fill="#ffd5d0">D · 24T</text>
            <text x={58} y={104} textAnchor="middle" fontSize={11} fill="#ffe4e0">↻ 3바퀴</text>

            <path d={gearPath(150, 92, 50, 44, 18)} fill="rgba(225,236,248,0.12)" stroke="#dce8f5" strokeWidth={2} />
            <path d={gearPath(150, 92, 27, 22, 10)} fill="rgba(235,193,110,0.25)" stroke="#f2cf84" strokeWidth={2} />
            <circle cx={150} cy={92} r={5} fill="#f2cf84" />
            <text x={150} y={32} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="#dce8f5">A(36T) · D와 맞물림</text>
            <text x={150} y={164} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="#f2cf84">B(18T) · A와 핀 동축</text>

            <line x1={177} y1={92} x2={228} y2={92} stroke="#f2cf84" strokeDasharray="3 3" strokeWidth={1.6} />
            <path d={gearPath(256, 92, 26, 21, 12)} fill="rgba(225,236,248,0.14)" stroke="#dce8f5" strokeWidth={2} />
            <text x={256} y={96} textAnchor="middle" fontSize={12} fontWeight={800} fill="#edf4fb">C·12T</text>
            <text x={256} y={136} textAnchor="middle" fontSize={10.5} fill="#c4d9ed">B와 맞물림</text>

            <path d={gearPath(330, 92, 20, 16, 9)} fill="rgba(235,193,110,0.18)" stroke="#f2cf84" strokeWidth={2} />
            <text x={330} y={96} textAnchor="middle" fontSize={11.5} fontWeight={800} fill="#f7df9d">E·9T</text>
            <text x={330} y={136} textAnchor="middle" fontSize={10.5} fill="#f2cf84">C와 맞물림</text>
          </svg>
          <p className="clue-caption clue-caption--light">
            ① 이빨이 맞물린 두 바퀴는 반대 방향으로 돌며 (톱니 수 × 회전수)가 같다.
            <br />
            ② 핀으로 묶인 동축(A·B)은 같은 방향, 같은 회전수로 함께 돈다.
          </p>
        </div>
      )

    case 'prism-chart':
      return (
        <div className="clue-sheet clue-sheet--diagram">
          <svg viewBox="0 0 360 150" className="clue-svg">
            <circle cx={145} cy={72} r={44} fill="rgba(212,53,45,0.55)" stroke="#181612" strokeWidth={2} />
            <circle cx={215} cy={72} r={44} fill="rgba(41,108,204,0.55)" stroke="#181612" strokeWidth={2} />
            <text x={118} y={76} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fff">적색</text>
            <text x={242} y={76} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fff">청색</text>
            <text x={180} y={76} textAnchor="middle" fontSize={13.5} fontWeight={800} fill="#fff">자홍</text>
          </svg>
          <p className="clue-caption">
            • <strong>적색 필터</strong>는 적색 빛만, <strong>청색 필터</strong>는 청색 빛만 통과시킨다.
            <br />
            • 두 빛이 각 필터를 지나 중앙 렌즈에서 합쳐져 <strong>자홍색</strong>이 되면 도면함이 열린다.
          </p>
        </div>
      )

    case 'projection-frames':
      return (
        <div className="clue-sheet clue-sheet--blueprint">
          <div className="ortho-grid">
            <div className="ortho-box">
              <h4>평면도 (위에서 본 위치)</h4>
              <svg viewBox="0 0 132 138" className="clue-svg">
                {[0, 1, 2].map((r) =>
                  [0, 1, 2].map((c) => {
                    const on =
                      (c === 0 && r === 2) ||
                      (c === 0 && r === 0) ||
                      (c === 1 && r === 1) ||
                      (c === 2 && r === 0)
                    return (
                      <rect
                        key={`${r}-${c}`}
                        x={12 + c * 36}
                        y={8 + r * 34}
                        width={32}
                        height={30}
                        rx={2}
                        fill={on ? '#e5b865' : '#122438'}
                        stroke="#7594b5"
                      />
                    )
                  }),
                )}
                <text x={66} y={128} textAnchor="middle" fontSize={11} fill="#dce8f5">▲ 앞쪽 (정면 방향)</text>
              </svg>
            </div>
            <div className="ortho-box">
              <h4>정면도 (열별 최고층)</h4>
              <svg viewBox="0 0 132 138" className="clue-svg">
                {[3, 4, 2].map((h, c) => (
                  <g key={c}>
                    {[0, 1, 2, 3].map((lvl) => (
                      <rect
                        key={lvl}
                        x={14 + c * 36}
                        y={82 - lvl * 24}
                        width={30}
                        height={21}
                        rx={2}
                        fill={lvl < h ? '#d7e6f5' : '#102033'}
                        stroke="#57789c"
                      />
                    ))}
                    <text x={29 + c * 36} y={124} textAnchor="middle" fontSize={11} fill="#dce8f5">{c + 1}열</text>
                  </g>
                ))}
              </svg>
            </div>
            <div className="ortho-box">
              <h4>우측면도 (행별 최고층)</h4>
              <svg viewBox="0 0 132 138" className="clue-svg">
                {[1, 4, 3].map((h, row) => (
                  <g key={row}>
                    {[0, 1, 2, 3].map((lvl) => (
                      <rect
                        key={lvl}
                        x={14 + row * 36}
                        y={82 - lvl * 24}
                        width={30}
                        height={21}
                        rx={2}
                        fill={lvl < h ? '#e5b865' : '#102033'}
                        stroke="#6e5a33"
                      />
                    ))}
                    <text x={29 + row * 36} y={124} textAnchor="middle" fontSize={11} fill="#f2deb1">
                      {['앞줄', '가운데', '뒷줄'][row]}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
          <p className="clue-caption clue-caption--light">세 면에서 본 최대 층수를 모두 만족하는 네 기둥의 높이를 구하자.</p>
        </div>
      )

    case 'syllable-tablet':
      return (
        <div className="clue-sheet clue-sheet--diagram">
          <div className="syllable-board-label">뒤쪽 (벽면 방향)</div>
          <div className="syllable-board">
            {[
              ['다', '구', '장'],
              ['식', '락', '당'],
              ['천', '밀', '실'],
            ].flat().map((ch, idx) => (
              <div key={idx} className="syllable-cell">{ch}</div>
            ))}
          </div>
          <div className="syllable-board-label">▲ 앞쪽 (정면 방향)</div>
          <p className="clue-caption">기둥이 선 네 칸의 글자를 <strong>1층 → 2층 → 3층 → 4층</strong> 순서로 읽자.</p>
        </div>
      )

    case 'brass-mobile':
      return (
        <div className="clue-sheet clue-sheet--diagram">
          <svg viewBox="0 0 420 265" className="clue-svg">
            <rect x={209} y={8} width={2.4} height={26} fill="#2a2722" />
            <rect x={90} y={32} width={240} height={4.5} rx={2} fill="#363938" />
            <circle cx={210} cy={34} r={5} fill="#9e2a22" />
            <text x={150} y={24} textAnchor="middle" fontSize={12} fontWeight={800} fill="#9e2a22">팔 2</text>
            <text x={270} y={24} textAnchor="middle" fontSize={12} fontWeight={800} fill="#9e2a22">팔 2</text>

            <rect x={89} y={36} width={2.2} height={54} fill="#2a2722" />
            <rect x={50} y={88} width={120} height={4} rx={2} fill="#363938" />
            <circle cx={90} cy={90} r={4.5} fill="#9e2a22" />
            <text x={70} y={80} textAnchor="middle" fontSize={11} fontWeight={800} fill="#2a2722">1</text>
            <text x={130} y={80} textAnchor="middle" fontSize={11} fontWeight={800} fill="#2a2722">3</text>
            <rect x={49} y={92} width={2} height={40} fill="#2a2722" />
            <polygon points="50,130 68,150 50,170 32,150" fill="#c79e61" stroke="#181612" strokeWidth={1.6} />
            <text x={50} y={155} textAnchor="middle" fontSize={14} fontWeight={800} fill="#181612">◆</text>
            <rect x={169} y={92} width={2} height={40} fill="#2a2722" />
            <polygon points="170,130 189,166 151,166" fill="#c79e61" stroke="#181612" strokeWidth={1.6} />
            <text x={170} y={159} textAnchor="middle" fontSize={13} fontWeight={800} fill="#181612">▲</text>

            <rect x={329} y={36} width={2.2} height={54} fill="#2a2722" />
            <rect x={250} y={88} width={120} height={4} rx={2} fill="#363938" />
            <circle cx={330} cy={90} r={4.5} fill="#9e2a22" />
            <text x={290} y={80} textAnchor="middle" fontSize={11} fontWeight={800} fill="#2a2722">2</text>
            <text x={350} y={80} textAnchor="middle" fontSize={11} fontWeight={800} fill="#2a2722">1</text>
            <rect x={249} y={92} width={2} height={40} fill="#2a2722" />
            <circle cx={250} cy={150} r={18} fill="#c79e61" stroke="#181612" strokeWidth={1.6} />
            <text x={250} y={155} textAnchor="middle" fontSize={14} fontWeight={800} fill="#181612">●</text>

            <rect x={369} y={92} width={2} height={84} fill="#2a2722" />
            <rect x={340} y={174} width={70} height={3.6} rx={1.8} fill="#363938" />
            <circle cx={360} cy={176} r={4} fill="#9e2a22" />
            <text x={349} y={166} textAnchor="middle" fontSize={11} fontWeight={800} fill="#2a2722">1</text>
            <text x={388} y={166} textAnchor="middle" fontSize={11} fontWeight={800} fill="#2a2722">3</text>
            <rect x={339} y={178} width={2} height={34} fill="#2a2722" />
            <circle cx={340} cy={228} r={17} fill="#c79e61" stroke="#181612" strokeWidth={1.6} />
            <text x={340} y={234} textAnchor="middle" fontSize={15} fontWeight={800} fill="#181612">★</text>
            <rect x={409} y={178} width={2} height={32} fill="#2a2722" />
            <rect x={391} y={210} width={36} height={32} rx={4} fill="#2c3032" stroke="#181612" strokeWidth={1.6} />
            <text x={409} y={231} textAnchor="middle" fontSize={13} fontWeight={800} fill="#f2ead7" fontFamily="IBM Plex Mono, monospace">2근</text>
          </svg>
        </div>
      )

    case 'torque-memo':
      return (
        <div className="clue-sheet clue-sheet--ruled">
          <div className="sheet-stamp">배급 계량 규약표</div>
          <ul className="sheet-list">
            <li>막대와 줄의 무게는 무시한다.</li>
            <li>모든 수평 막대는 양쪽의 <strong>(무게 × 중심까지 팔 길이)</strong>가 같다.</li>
            <li>아래 매달린 막대의 <strong>전체 무게 합</strong>이 위 고리에 그대로 실린다.</li>
            <li>식자재 금고 번호 순서: <strong>◆ · ● · ★ · ▲</strong></li>
          </ul>
        </div>
      )

    case 'music-rules':
      return (
        <div className="clue-sheet clue-sheet--torn">
          <div className="sheet-stamp sheet-stamp--red">복원된 67조각 쪽지</div>
          <p className="torn-quote">
            “절대 입 닫아라. 이미 의식이 없으시다. 오늘 중으로 끝날 것 같다. 너만 이 깨물고 버텨라.”
          </p>
          <div className="sheet-divider" />
          <div className="sheet-subhead">[뒷면 — 비상 인터폰 4박자 호출 약속]</div>
          <ol className="sheet-list sheet-list--ol">
            <li>다섯 음(도·레·미·솔·라) 중 <strong>「레」 버튼은 고장</strong>이다. 나머지 네 음을 1~4박에 한 번씩만 쓴다.</li>
            <li>가장 높은 음 <strong>「라」</strong>는 첫 박(1박)에도, 마지막 박(4박)에도 오지 않는다.</li>
            <li>가장 낮은 음 <strong>「도」</strong>는 <strong>「라」</strong>의 바로 다음 박자에 울린다.</li>
            <li><strong>「솔」</strong>은 <strong>「미」</strong>보다 <strong>두 박자 이상</strong> 앞서 울린다.</li>
          </ol>
        </div>
      )

    case 'dome-plaque':
      return (
        <div className="clue-sheet">
          <div className="sheet-stamp">비상 배전반 점검 규격표</div>
          <p className="sheet-prose">
            외륜·중륜·내륜 세 원형 단자 고리를 60°씩 돌려 네 방위 단자의 전류 합을 동시에 맞춘다.
          </p>
          <div className="sheet-grid">
            <div className="sheet-cell"><span>12시 단자</span><strong>합 = 13A</strong></div>
            <div className="sheet-cell"><span>4시 단자</span><strong>합 = 13A</strong></div>
            <div className="sheet-cell"><span>8시 단자</span><strong>합 = 13A</strong></div>
            <div className="sheet-cell"><span>6시 접지</span><strong>합 = 9A</strong></div>
          </div>
        </div>
      )

    case 'master-will':
      return (
        <div className="clue-sheet clue-sheet--ruled">
          <div className="sheet-stamp sheet-stamp--red">1987. 08. 28 아내의 수첩</div>
          <p className="sheet-prose">
            비상 신고반의 12시 문자판에서 <strong>12시(0)부터 출발</strong>해 아래 네 수만큼 <strong>시계방향으로 차례로 누적 이동</strong>한 자리의 네 글자를 입력하면 정문 셔터가 열리고 신고 신호가 나간다. (12를 넘으면 1부터 다시 센다.)
          </p>
          <ol className="sheet-list sheet-list--ol">
            <li><strong>첫째 자리</strong>: 1층 작업실 <strong>가장 긴 건조추의 왕복 시간(초)</strong>만큼 이동</li>
            <li><strong>둘째 자리</strong>: 2층 경리실 건축 도면의 <strong>가장 높은 기둥 층수</strong>만큼 더 이동</li>
            <li><strong>셋째 자리</strong>: 3층 구내식당 저울에서 <strong>가장 무거웠던 분동 무게(근)</strong>만큼 더 이동</li>
            <li><strong>넷째 자리</strong>: 4층 천장 다락 차단기의 <strong>목표 전류 수치(13)</strong>만큼 더 이동</li>
          </ol>
        </div>
      )

    case 'leap-dial':
      return (
        <div className="clue-sheet clue-sheet--dark-dial">
          <svg viewBox="0 0 280 280" className="clue-svg" style={{ maxWidth: 235 }}>
            <circle cx={140} cy={140} r={124} fill="#181b1a" stroke="#c89a4d" strokeWidth={3} />
            <circle cx={140} cy={140} r={86} fill="none" stroke="rgba(235,220,185,0.35)" strokeDasharray="3 4" />
            <circle cx={140} cy={140} r={11} fill="#b83428" />
            <text x={140} y={144} textAnchor="middle" fontSize={9.5} fontWeight={800} fill="#fff">12</text>
            {LEAP_DIAL_HOURS.map((item, idx) => {
              const ang = (idx * 30 - 90) * (Math.PI / 180)
              const rx = 140 + Math.cos(ang) * 104
              const ry = 140 + Math.sin(ang) * 104
              const hx = 140 + Math.cos(ang) * 70
              const hy = 140 + Math.sin(ang) * 70
              return (
                <g key={item.hour}>
                  <circle cx={rx} cy={ry} r={17} fill="#efe5cb" stroke="#181612" strokeWidth={1.6} />
                  <text x={rx} y={ry + 5} textAnchor="middle" fontSize={14} fontWeight={800} fill="#181612" fontFamily="Noto Serif KR, serif">
                    {item.char}
                  </text>
                  <text x={hx} y={hy + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="#e8c884" fontFamily="IBM Plex Mono, monospace">
                    {item.hour}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      )
  }
}
