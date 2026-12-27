import { useState } from 'react'

const HUES = ['#e8704f', '#3b9ee8', '#d970b8', '#8b6ee0', '#d99a1e', '#2faa8a', '#e05a7a', '#5f86e8', '#6c9a3a']

// Growth comes from how many days this habit has been done, so it never resets to zero.
const stageOf = days => days >= 30 ? 4 : days >= 14 ? 3 : days >= 5 ? 2 : days >= 1 ? 1 : 0

function Growth({ night, stage, lit }) {
  if (night) {
    const len = 6 + stage * 7
    return (
      <svg width="34" height="46" viewBox="0 0 34 46" aria-hidden="true">
        {lit && <ellipse cx="17" cy="22" rx="15" ry="22" fill="#ff8a2a" opacity=".25" />}
        <path d={`M13 34V${34 - len}L17 ${28 - len}l4 6v${len}Z`} fill={lit ? '#ffab3d' : '#9ba0ab'} style={{ transition: 'd .8s' }} />
        <path d="M8 34h18v4H8ZM15 38h4v7h-4Z" fill="#c99a3d" />
      </svg>
    )
  }
  const h = 6 + stage * 6
  return (
    <svg width="34" height="46" viewBox="0 0 34 46" aria-hidden="true">
      <path d={`M17 36V${36 - h}`} stroke="#3f8a4c" strokeWidth="2.5" />
      {stage > 0 && <path d={`M17 ${36 - h / 2}c-8 0-10-6-10-6s8-1 10 6Zm0-4c8 0 10-6 10-6s-8-1-10 6Z`} fill="#56a65b" />}
      {stage >= 2 && <g transform={`translate(17 ${36 - h})`}>{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cy="-5" rx="3.4" ry="5.5" transform={`rotate(${a})`} fill={lit ? '#ff7f9f' : '#e9b8c4'} />)}<circle r="3" fill="#ffd45e" /></g>}
      <path d="M8 36h18l-3 9H11Z" fill="#c4714f" />
    </svg>
  )
}

export default function Tiles({ night, habits, checks, comments, history, today, toggleHabit, saveComment }) {
  const [note, setNote] = useState(null)
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}>
      {habits.map((h, i) => {
        const done = !!checks[h.id]
        const days = Object.entries(history).filter(([d, v]) => d !== today && v.checks?.[h.id]).length + (done ? 1 : 0)
        const hue = HUES[i % HUES.length]
        return (
          <div key={h.id} style={{ gridColumn: note === h.id ? '1 / -1' : 'auto', borderRadius: 14, padding: 10, textAlign: 'left', background: done ? hue + '40' : hue + '17', border: `1px solid ${hue}${done ? '' : '44'}`, transition: 'background .4s, transform .2s' }}>
            <button onClick={() => toggleHabit(h.id)} aria-pressed={done}
              style={{ display: 'flex', width: '100%', gap: 6, alignItems: 'flex-end', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', color: 'var(--ink)' }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 18 }}>{done ? '✅' : h.icon}</span>
                <span style={{ display: 'block', fontSize: 12, fontWeight: 500, marginTop: 4, lineHeight: 1.35 }}>{h.label}</span>
                <span style={{ display: 'block', fontSize: 10, color: 'var(--soft)', marginTop: 2 }}>+{h.xp} XP · {days}d</span>
              </span>
              <Growth night={night} stage={stageOf(days)} lit={done} />
            </button>
            <button onClick={() => setNote(note === h.id ? null : h.id)} style={{ background: 'none', border: 'none', color: 'var(--soft)', fontFamily: 'inherit', fontSize: 10, cursor: 'pointer', padding: '6px 0 0' }}>
              {note === h.id ? 'close' : comments[h.id] ? 'note ✎' : 'add note'}
            </button>
            {note === h.id && (
              <textarea aria-label={'Note for ' + h.label} value={comments[h.id] || ''} onChange={e => saveComment(h.id, e.target.value)} placeholder="Be honest. The mirror only works if you stop performing for it."
                style={{ width: '100%', height: 60, marginTop: 6, padding: 8, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--card)', color: 'var(--ink)', fontFamily: 'inherit', fontSize: 12, resize: 'none' }} />
            )}
          </div>
        )
      })}
    </div>
  )
}
