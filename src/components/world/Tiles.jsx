import { useState } from 'react'
import { ICONS } from './theme'

const HUES = ['#e8704f', '#3b9ee8', '#d970b8', '#8b6ee0', '#d99a1e', '#2faa8a', '#e05a7a', '#5f86e8', '#6c9a3a']

// Growth comes from how many days this habit has been done, so it never resets to zero.
const stageOf = days => days >= 30 ? 4 : days >= 14 ? 3 : days >= 5 ? 2 : days >= 1 ? 1 : 0

function Icon({ id, emoji, done, hue }) {
  return (
    <span key={done ? 'on' : 'off'} className={done ? 'pop' : undefined} style={{ color: hue, display: 'inline-grid', placeItems: 'center', width: 34, height: 34, borderRadius: '50%', background: done ? hue : hue + '2e', fontSize: 16 }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={done ? '#fff' : 'var(--ink)'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {done ? <path d="M5 13l4 4L19 7" /> : ICONS[id] ? <path d={ICONS[id]} /> : <text x="12" y="17" textAnchor="middle" fontSize="15" stroke="none">{emoji}</text>}
      </svg>
    </span>
  )
}

function Growth({ night, stage, lit }) {
  if (night) {
    const len = 9 + stage * 5.5, top = 33 - len
    return (
      <svg width="48" height="65" viewBox="0 0 34 46" aria-hidden="true" style={{ filter: lit ? 'drop-shadow(0 0 6px #ff8a2a)' : 'none' }}>
        <path d={`M13 33V${top}L17 ${top - 7}L21 ${top}V33Z`} fill={lit ? '#ff9d2e' : '#aab0bb'} />
        <path d={`M17 ${top - 7}L21 ${top}V33H17Z`} fill={lit ? '#e2560f' : '#6d727d'} />
        <path d={`M17 ${top - 2}V31`} stroke={lit ? '#fff3bd' : '#e3e7ee'} strokeWidth="1" />
        <path d="M7 32q10 4 20 0v4q-10 3-20 0Z" fill="#d9ab4a" />
        <path d="M15 36h4v6h-4Z" fill="#6b4329" /><path d="M15 38l4 1.5M15 40.5l4 1.5" stroke="#b07a48" strokeWidth=".8" />
        <circle cx="17" cy="43.5" r="2.3" fill="#d9ab4a" />
      </svg>
    )
  }
  const h = 7 + stage * 5.5, y = 34 - h
  const leaf = (at, s) => <g transform={`translate(17 ${at}) scale(${s})`}><path d="M0 0C-4 1-11-1-12-7-6-8-1-5 0 0Z" fill="#4c9a52" /><path d="M0-1C4 0 11-2 12-8 6-9 1-6 0-1Z" fill="#6bb65c" /></g>
  return (
    <svg width="48" height="65" viewBox="0 0 34 46" aria-hidden="true">
      <ellipse cx="17" cy="44.5" rx="11" ry="1.5" fill="#000" opacity=".18" />
      <path d={`M17 35C15 ${35 - h * .4} 19 ${35 - h * .7} 17 ${y}`} stroke="#2c6a39" strokeWidth="2" fill="none" strokeLinecap="round" />
      {leaf(stage > 1 ? 34 - h * .3 : y + 1, stage ? .9 : .6)}
      {stage >= 2 && leaf(34 - h * .65, .65)}
      {stage >= 2 && (
        <g transform={`translate(17 ${y}) scale(${.6 + stage * .12})`}>
          {[0, 60, 120, 180, 240, 300].map(a => <ellipse key={a} cy="-5" rx="3.4" ry="5.2" transform={`rotate(${a})`} fill={lit ? (a % 120 ? '#e2588f' : '#ff93b8') : '#dcb3c1'} />)}
          <circle r="3" fill="#ffd45e" />
        </g>
      )}
      <path d="M9 37h16l-2.5 7.5h-11Z" fill="#c4714f" /><path d="M17 37h8l-2.5 7.5H17Z" fill="#9f563a" />
      <path d="M7.5 34h19v3.5h-19Z" fill="#d88762" />
    </svg>
  )
}

export default function Tiles({ night, habits, checks, comments, history, today, toggleHabit, saveComment, onTrain }) {
  const [note, setNote] = useState(null)
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}>
      {habits.map((h, i) => {
        const done = !!checks[h.id]
        const days = Object.entries(history).filter(([d, v]) => d !== today && v.checks?.[h.id]).length + (done ? 1 : 0)
        const hue = HUES[i % HUES.length]
        return (
          <div key={h.id} className="gloss" style={{ paddingRight: h.id === 'train' ? 76 : 10, gridColumn: note === h.id ? '1 / -1' : 'auto', borderRadius: 24, padding: 10, textAlign: 'left', background: done ? hue + '40' : hue + '17', border: `1px solid ${hue}${done ? '' : '44'}`, transition: 'background .4s, transform .2s' }}>
            <button onClick={() => toggleHabit(h.id)} aria-pressed={done}
              style={{ display: 'flex', width: '100%', gap: 6, alignItems: 'flex-end', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', color: 'var(--ink)' }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <Icon id={h.id} emoji={h.icon} done={done} hue={hue} />
                <span style={{ display: 'block', fontSize: 13.5, fontWeight: 600, marginTop: 7, lineHeight: 1.35 }}>{h.label}</span>
                <span style={{ display: 'block', fontSize: 10, color: 'var(--soft)', marginTop: 2 }}>+{h.xp} XP · {days}d</span>
              </span>
              {h.id !== 'train' && <Growth night={night} stage={stageOf(days)} lit={done} />}
            </button>
            {h.id === 'train' && (
              <button onClick={onTrain} style={{ position: 'absolute', right: 8, top: 8, bottom: 8, width: 62, borderRadius: 18, border: `1px solid ${hue}`, background: hue + '33', color: 'var(--ink)', fontFamily: 'inherit', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>Today&apos;s<br />workout<br />›</button>
            )}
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
