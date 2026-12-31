import { useRef, useState } from 'react'
import Sheet from '../Sheet'
import { field, label, note, pill } from '../ui'

const uid = () => Math.random().toString(36).slice(2, 9)
const card = mc => ({ background: mc.cardBg, padding: 16, textAlign: 'left' })
const daysInYear = y => (new Date(y, 1, 29).getMonth() === 1 ? 366 : 365)

// Every day of the year is one scale of the blade (night) or one leaf of the tree (garden).
function YearPiece({ mc, night, history, today, checks, profile }) {
  const [turn, setTurn] = useState(-18)
  const from = useRef(null)
  const year = Number(today.slice(0, 4))
  const total = daysInYear(year)
  const todayNo = Math.round((Date.parse(today) - Date.parse(`${year}-01-01`)) / 864e5)
  const shown = new Set()
  Object.entries({ ...history, [today]: { checks } }).forEach(([d, v]) => {
    if (d.startsWith(String(year)) && Object.values(v.checks || {}).some(Boolean)) shown.add(Math.round((Date.parse(d) - Date.parse(`${year}-01-01`)) / 864e5))
  })
  const pos = i => {
    if (night) {
      let row = 0, left = i, width = 1
      while (left >= width) { left -= width; row++; width = Math.min(6, Math.floor(row / 2) + 1) }
      return { x: 100 + (left - (width - 1) / 2) * 10, y: 14 + row * 4.55, r: 4.9 }
    }
    const a = i * 2.39996, d = Math.sqrt(i / total) * 92
    return { x: 100 + Math.cos(a) * d, y: 122 + Math.sin(a) * d * 1.02, r: 4.2 }
  }
  return (
    <div className="glass" style={card(mc)}>
      <div className="title" style={{ fontSize: 20 }}>{night ? `The ${year} Blade` : `The ${year} Tree`}</div>
      <div style={note}>{shown.size} of {total} days {night ? 'forged' : 'leafed'}. Drag to turn it.</div>
      <div style={{ perspective: 700, touchAction: 'pan-y', cursor: 'grab' }}
        onPointerDown={e => { from.current = e.clientX - turn * 2; e.currentTarget.setPointerCapture(e.pointerId) }}
        onPointerMove={e => from.current !== null && setTurn(Math.max(-60, Math.min(60, (e.clientX - from.current) / 2)))}
        onPointerUp={() => { from.current = null }} onPointerCancel={() => { from.current = null }}>
        <svg viewBox="0 0 200 380" role="img" aria-label={`${shown.size} of ${total} days`} style={{ display: 'block', width: '100%', maxHeight: 420, transform: `rotateY(${turn}deg)`, filter: `drop-shadow(0 8px 14px #0006)` }}>
          {!night && <g stroke="#7a5138" fill="none" strokeLinecap="round">
            <path d="M86 372c14-8 12-60 11-200h6c-1 140-3 192 11 200Z" fill="#7a5138" stroke="none" />
            <path d="M99 240C80 214 62 196 46 154M101 222C124 196 140 176 156 138M99 196C88 170 78 130 76 80M101 182C114 152 122 118 124 70M100 172V46" strokeWidth="4.5" />
            <path d="M40 372h120" stroke="#8fbf6a" strokeWidth="6" />
          </g>}
          {Array.from({ length: total }, (_, i) => {
            const { x, y, r: base } = pos(i)
            const r = night ? base : 4.2
            const lit = shown.has(i)
            const fill = lit ? mc.accent : night ? (i % 2 ? '#6b7180' : '#565c69') : (i % 2 ? '#bccf9c' : '#cadbab')
            return night
              ? <path key={i} className={i === todayNo ? 'twinkle' : undefined} d={`M${x} ${y - r}L${x + r} ${y}L${x} ${y + r * 1.5}L${x - r} ${y}Z`} fill={fill} stroke={i === todayNo ? 'var(--ink)' : 'none'} />
              : <ellipse key={i} className={i === todayNo ? 'twinkle' : undefined} cx={x} cy={y} rx={r} ry={r * .65} transform={`rotate(${(i * 47) % 180} ${x} ${y})`} fill={lit ? mc.accent : fill} opacity={lit ? 1 : .8} stroke={i === todayNo ? 'var(--ink)' : 'none'} />
          })}
          {night && <>
            <rect x="58" y="303" width="84" height="10" rx="5" fill="#d9ab4a" />
            <rect x="93" y="313" width="14" height="46" rx="5" fill="#54321f" />
            <path d="M93 322l14 6M93 332l14 6M93 342l14 6" stroke="#b07a48" strokeWidth="2" />
            <circle cx="100" cy="366" r="10" fill="#d9ab4a" />
          </>}
        </svg>
      </div>
      {(profile.name || profile.motto) && <div style={{ textAlign: 'center', letterSpacing: '.12em', fontSize: 12, marginTop: 8 }}>{profile.name}{profile.motto ? ' · ' + profile.motto : ''}</div>}
    </div>
  )
}

function Ingot({ mc, goal, save }) {
  const [amount, setAmount] = useState('')
  const [edit, setEdit] = useState(false)
  const [form, setForm] = useState({ name: '', target: '' })
  const sum = goal ? goal.entries.reduce((a, e) => a + e.amount, 0) : 0
  const level = goal ? Math.max(0, Math.min(1, sum / goal.target)) : 0
  const rupees = n => '₹' + n.toLocaleString('en-IN')
  return (
    <div className="glass" style={card(mc)}>
      <div className="title" style={{ fontSize: 20 }}>The Ingot</div>
      {!goal || edit ? (
        <form onSubmit={e => { e.preventDefault(); const t = Number(form.target); if (form.name.trim() && t > 0) { save({ name: form.name.trim(), target: t, entries: goal?.entries || [] }); setEdit(false) } }}>
          <span style={label}>What are you saving or earning for?</span>
          <input aria-label="Money goal name" style={field} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <span style={label}>Amount in rupees</span>
          <input aria-label="Target amount" type="number" min="1" style={field} value={form.target} onChange={e => setForm({ ...form, target: e.target.value })} />
          <button type="submit" style={{ ...pill(mc, true), marginTop: 10 }}>Set the mould</button>
        </form>
      ) : (
        <>
          <div style={note}>{goal.name} · {rupees(sum)} of {rupees(goal.target)}</div>
          <svg viewBox="0 0 220 100" style={{ display: 'block', width: '100%', margin: '8px 0' }} role="img" aria-label={`${Math.round(level * 100)} percent filled`}>
            <defs>
              <clipPath id="mould"><path d="M40 14h140l26 68H14Z" /></clipPath>
              <linearGradient id="molten" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff2a8" /><stop offset=".4" stopColor="#ffc13b" /><stop offset="1" stopColor="#d1730c" /></linearGradient>
            </defs>
            <path d="M40 14h140l26 68H14Z" fill="var(--line)" />
            <g clipPath="url(#mould)">
              <g style={{ transform: `translateY(${82 - level * 68}px)`, transition: 'transform 1.2s cubic-bezier(.32,.72,0,1)' }}>
                <path className="wave" d="M-66 0q16-5 33 0t33 0 33 0 33 0 33 0 33 0 33 0 33 0 33 0V100H-66Z" fill="url(#molten)" />
              </g>
            </g>
            <path d="M40 14h140l26 68H14Z" fill="none" stroke="#8b8f99" strokeWidth="4" strokeLinejoin="round" />
            <path d="M46 20h60" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
          </svg>
          {level >= 1 && <div style={{ textAlign: 'center', fontWeight: 700 }}>Cast. You did it.</div>}
          <form style={{ display: 'flex', gap: 8 }} onSubmit={e => { e.preventDefault(); const v = Number(amount); if (v) { save({ ...goal, entries: [...goal.entries, { id: uid(), amount: v }] }); setAmount(''); navigator.vibrate?.(12) } }}>
            <input aria-label="Amount to pour" type="number" placeholder="Pour in ₹" style={field} value={amount} onChange={e => setAmount(e.target.value)} />
            <button type="submit" className="gel" style={pill(mc, true)}>Pour</button>
          </form>
          <div style={{ display: 'flex', gap: 14, marginTop: 8 }}>
            {goal.entries.length > 0 && <button style={{ ...note, background: 'none', border: 0, cursor: 'pointer', padding: 0 }} onClick={() => save({ ...goal, entries: goal.entries.slice(0, -1) })}>Undo last</button>}
            <button style={{ ...note, background: 'none', border: 0, cursor: 'pointer', padding: 0 }} onClick={() => { setForm({ name: goal.name, target: String(goal.target) }); setEdit(true) }}>Change goal</button>
          </div>
        </>
      )}
    </div>
  )
}

function Coins({ mc, wins, save, today }) {
  const [text, setText] = useState('')
  const [open, setOpen] = useState(null)
  const [shake, setShake] = useState(0)
  return (
    <div className="glass" style={card(mc)}>
      <div className="title" style={{ fontSize: 20 }}>Struck Coins</div>
      <div style={note}>{wins.length ? `${wins.length} in the chest. Tap a coin to read it.` : 'Strike your first win.'}</div>
      <form style={{ display: 'flex', gap: 8, margin: '10px 0' }} onSubmit={e => { e.preventDefault(); if (text.trim()) { save([...wins, { id: uid(), date: today, text: text.trim() }]); setText(''); navigator.vibrate?.([10, 30, 30]) } }}>
        <input aria-label="A win" placeholder="A win, however small" style={field} value={text} onChange={e => setText(e.target.value)} />
        <button type="submit" className="gel" style={pill(mc, true)}>Strike</button>
      </form>
      <div key={shake} className={shake ? 'shake' : undefined} style={{ minHeight: 90, borderRadius: '10px 10px 24px 24px', background: 'linear-gradient(#5a3522, #2f1a10)', border: '3px solid #d9ab4a', display: 'flex', flexWrap: 'wrap-reverse', justifyContent: 'center', alignContent: 'flex-start', padding: 10, gap: 2 }}>
        {wins.slice(-40).map(w => (
          <button key={w.id} className="drop" aria-label={'Win from ' + w.date} onClick={() => setOpen(w)}
            style={{ width: 38, height: 38, borderRadius: '50%', border: '2px solid #fff0b0', cursor: 'pointer', background: 'radial-gradient(circle at 32% 28%, #fff6c4, #f0b429 55%, #a86a0c)', color: '#5a3a05', fontSize: 11, fontWeight: 800 }}>{w.date.slice(8)}</button>
        ))}
      </div>
      {wins.length > 1 && <button style={{ ...pill(mc), marginTop: 10 }} onClick={() => { setShake(shake + 1); setOpen(wins[Math.floor(Math.random() * wins.length)]) }}>Shake the chest</button>}
      {open && (
        <Sheet title={open.date} mc={mc} onClose={() => setOpen(null)}>
          <p style={{ fontSize: 16, lineHeight: 1.6 }}>{open.text}</p>
          <button style={pill(mc)} onClick={() => { save(wins.filter(w => w.id !== open.id)); setOpen(null) }}>Remove this coin</button>
        </Sheet>
      )}
    </div>
  )
}

function Letters({ mc, letters, save, today }) {
  const [text, setText] = useState('')
  const [date, setDate] = useState('')
  const [open, setOpen] = useState(null)
  return (
    <div className="glass" style={card(mc)}>
      <div className="title" style={{ fontSize: 20 }}>Sealed Letters</div>
      <div style={note}>Write to your future self. It opens on the date you choose.</div>
      <form onSubmit={e => { e.preventDefault(); if (text.trim() && date > today) { save([...letters, { id: uid(), written: today, opens: date, text: text.trim() }]); setText(''); setDate('') } }}>
        <textarea aria-label="Letter" style={{ ...field, height: 80, marginTop: 8 }} value={text} onChange={e => setText(e.target.value)} />
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <input aria-label="Opening date" type="date" min={today} style={field} value={date} onChange={e => setDate(e.target.value)} />
          <button type="submit" className="gel" style={pill(mc, true)}>Seal</button>
        </div>
      </form>
      {letters.map(l => {
        const ready = l.opens <= today
        return (
          <button key={l.id} disabled={!ready} onClick={() => setOpen(l)} style={{ display: 'flex', gap: 10, alignItems: 'center', width: '100%', marginTop: 8, padding: 10, borderRadius: 14, border: '1px solid var(--line)', background: '#f6eeda', color: '#2b2418', cursor: ready ? 'pointer' : 'default', fontFamily: 'inherit', textAlign: 'left' }}>
            <span style={{ width: 30, height: 30, borderRadius: '50%', flexShrink: 0, background: 'radial-gradient(circle at 35% 30%, #e0574a, #8c1f17)' }} />
            <span style={{ fontSize: 12.5 }}>{ready ? `From ${l.written}. Break the seal.` : `Opens ${l.opens}`}</span>
          </button>
        )
      })}
      {open && <Sheet title={'From ' + open.written} mc={mc} onClose={() => setOpen(null)}><p style={{ fontSize: 16, lineHeight: 1.7, fontFamily: 'Georgia, serif', whiteSpace: 'pre-wrap' }}>{open.text}</p></Sheet>}
    </div>
  )
}

export default function Vault({ S, setS, mc, night, today, checks }) {
  const vault = { wins: [], letters: [], money: null, ...S.vault }
  const save = patch => setS(s => ({ ...s, vault: { wins: [], letters: [], money: null, ...s.vault, ...patch } }))
  return (
    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <YearPiece mc={mc} night={night} history={S.history} today={today} checks={checks} profile={{ name: S.username, motto: S.custom?.motto }} />
      <Ingot mc={mc} goal={vault.money} save={money => save({ money })} />
      <Coins mc={mc} wins={vault.wins} today={today} save={wins => save({ wins })} />
      <Letters mc={mc} letters={vault.letters} today={today} save={letters => save({ letters })} />
    </div>
  )
}
