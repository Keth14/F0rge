import { useEffect, useRef, useState } from 'react'
import { ICONS } from './world/theme'
import { bedMin, itemsFor, replan, roundUp, toMin, toTime } from '../lib/planner'

const PX = 1.15 // pixels per minute
const TEXT = 'var(--ink)'
const SOFT = 'var(--soft)'

const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() }

export default function DayPlan({ S, setS, checks, toggleHabit, mc, today }) {
  const saved = { wake: '07:00', bed: '23:00', fixed: [], off: [], bumps: {}, bumpedOn: {}, ...S.planner }
  // Fixed events belong to one day only.
  const P = { ...saved, fixed: saved.fixed.filter(f => f.date === today) }
  const day = P.day && P.day.date === today ? P.day : null
  const wake = toMin(P.wake)
  const bed = bedMin(P.wake, P.bed)
  const [clock, setClock] = useState(nowMin)
  const now = clock < wake && clock + 1440 <= bed ? clock + 1440 : clock
  const [drag, setDrag] = useState(null)
  const [adding, setAdding] = useState(false)
  const [settings, setSettings] = useState(false)
  const [form, setForm] = useState({ label: '', time: '13:00', dur: 60 })
  const startY = useRef(0)

  useEffect(() => {
    const t = setInterval(() => setClock(nowMin()), 30000)
    return () => clearInterval(t)
  }, [])

  const save = patch => setS(s => ({ ...s, planner: { ...P, ...s.planner, ...patch } }))
  const items = itemsFor(S.habits, checks, P.off)
  const from = Math.min(Math.max(roundUp(now), wake), bed)
  const label = id => (S.habits.find(h => h.id === id) || {}).label || id

  function build(from, extra = {}, pinned = null, woke = false) {
    const fixed = extra.fixed || P.fixed
    const off = extra.off || P.off
    let todo = itemsFor(S.habits, checks, off)
    const busy = fixed.map(f => ({ start: toMin(f.time), dur: f.dur }))
    // Finished blocks keep their place on the timeline.
    const kept = {}
    Object.entries(day?.blocks || {}).forEach(([id, b]) => { if (checks[id]) { kept[id] = b; busy.push(b) } })
    // Phone quarantine is the first 90 minutes after waking, so only waking up moves it.
    const phone = day?.blocks.phone
    if (!woke && phone && pinned?.id !== 'phone' && todo.some(i => i.id === 'phone')) {
      todo = todo.filter(i => i.id !== 'phone')
      kept.phone = phone
      busy.push(phone)
    }
    if (pinned) {
      // Never drop a block on top of something that cannot move.
      for (const b of [...busy].sort((a, c) => a.start - c.start)) {
        if (pinned.start < b.start + b.dur && b.start < pinned.start + pinned.dur) pinned = { ...pinned, start: b.start + b.dur }
      }
      todo = todo.filter(i => i.id !== pinned.id)
      busy.push(pinned)
    }
    const r = replan(todo, from, bed, busy)
    const blocks = { ...kept, ...r.blocks }
    if (pinned) blocks[pinned.id] = { start: pinned.start, dur: pinned.dur }
    return { ...r, blocks }
  }

  function apply(from, reason, extra = {}, pinned = null, woke = false) {
    if (from >= bed) {
      save({ ...extra, day: { date: today, blocks: day?.blocks || {}, later: [], note: 'Past bedtime. Sleep; tomorrow starts fresh.' } })
      return
    }
    const r = build(from, extra, pinned, woke)
    const moved = Object.keys(r.blocks).filter(id => day?.blocks[id] && day.blocks[id].start !== r.blocks[id].start)
    const parts = [reason]
    if (moved.length) parts.push('Moved: ' + moved.map(label).join(', ') + '.')
    if (r.shorter.length) parts.push('Shorter today: ' + r.shorter.map(label).join(', ') + '.')
    if (r.later.length) parts.push('Can wait till tomorrow: ' + r.later.map(label).join(', ') + '.')
    else parts.push('Everything left still fits.')
    // Count one bump per habit per day.
    const bumps = { ...P.bumps }
    const bumpedOn = { ...P.bumpedOn }
    r.later.forEach(id => {
      if (bumpedOn[id] !== today) { bumps[id] = (bumps[id] || 0) + 1; bumpedOn[id] = today }
    })
    save({ ...extra, bumps, bumpedOn, day: { date: today, blocks: r.blocks, later: r.later, note: parts.join(' ') } })
  }

  // First visit of the day, or a new habit: lay it out.
  const unplaced = !!day && items.some(i => !day.blocks[i.id] && !day.later.includes(i.id))
  useEffect(() => {
    if (day && !unplaced) return
    const r = build(day ? from : wake)
    save({ day: { date: today, blocks: r.blocks, later: r.later, note: day ? 'Plan updated.' : 'Your day is laid out. Drag a block to move it.' } })
  }, [today, !!day, unplaced]) // eslint-disable-line react-hooks/exhaustive-deps

  function done(id) {
    if (!checks[id]) {
      const bumps = { ...P.bumps }
      delete bumps[id]
      save({ bumps })
    }
    toggleHabit(id)
  }

  const blocks = day?.blocks || {}
  // Begin at the first thing on the plan so empty morning hours don't push it off screen.
  const starts = [...Object.values(blocks).map(b => b.start), ...P.fixed.map(f => toMin(f.time))]
  const start = Math.floor(Math.min(...(starts.length ? starts : [wake]), from) / 60) * 60
  const height = (bed - start) * PX
  const stuck = items.filter(i => (P.bumps[i.id] || 0) >= 3)

  function down(e, id) {
    if (checks[id]) return
    startY.current = e.clientY
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ id, dy: 0 })
  }
  const move = e => drag && setDrag({ ...drag, dy: e.clientY - startY.current })
  function up() {
    if (!drag) return
    const b = blocks[drag.id]
    const delta = Math.round(drag.dy / PX / 15) * 15
    setDrag(null)
    if (!delta) return
    const at = Math.max(wake, Math.min(bed - b.dur, b.start + delta))
    apply(from, `${label(drag.id)} set to ${toTime(at)}.`, {}, { id: drag.id, start: at, dur: b.dur })
  }

  function addFixed(e) {
    e.preventDefault()
    if (!form.label.trim()) return
    const item = { id: `f${P.fixed.length}-${Math.round(e.timeStamp)}`, date: today, label: form.label.trim(), time: form.time, dur: Math.max(5, Number(form.dur) || 30) }
    apply(from, `${item.label} is fixed at ${item.time}.`, { fixed: [...P.fixed, item] })
    setAdding(false)
    setForm({ ...form, label: '' })
  }

  const btn = strong => ({
    padding: '10px 12px', borderRadius: 20, cursor: 'pointer', fontFamily: 'inherit', fontSize: 11,
    border: '1px solid ' + mc.accent + (strong ? '' : '55'),
    background: strong ? mc.accent : 'transparent', color: strong ? (mc.onAccent || '#0a0908') : TEXT,
  })
  const input = { padding: 8, borderRadius: 6, border: '1px solid var(--line)', background: mc.bg, color: TEXT, fontFamily: 'inherit', fontSize: 12, minWidth: 0 }

  const card = (id, b, text, icon, fixed) => {
    const isDone = !fixed && !!checks[id]
    const dragging = drag?.id === id
    const h = Math.max(30, b.dur * PX - 2)
    return (
      <div key={id} style={{
        position: 'absolute', left: 48, right: 0, top: (b.start - start) * PX, height: h,
        transform: dragging ? `translateY(${drag.dy}px)` : 'none', zIndex: dragging ? 5 : 1,
        transition: dragging ? 'none' : 'top .7s cubic-bezier(.22,1,.36,1), height .7s cubic-bezier(.22,1,.36,1)',
        display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px', borderRadius: 10, overflow: 'hidden',
        background: fixed ? 'var(--line)' : isDone ? mc.accent + '14' : mc.accent + '2b',
        border: '1px ' + (fixed ? 'dashed #78716c' : 'solid ' + mc.accent + (isDone ? '33' : '88')),
      }}>
        <div
          onPointerDown={fixed ? undefined : e => down(e, id)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)}
          style={{ flex: 1, alignSelf: 'stretch', display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, cursor: fixed || isDone ? 'default' : 'grab', touchAction: fixed ? 'auto' : 'none', userSelect: 'none' }}
        >
          {ICONS[id]
            ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={TEXT} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}><path d={ICONS[id]} /></svg>
            : <span style={{ fontSize: 14 }}>{icon}</span>}
          <span style={{ fontSize: 12, color: isDone ? SOFT : TEXT, textDecoration: isDone ? 'line-through' : 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{text}</span>
          <span style={{ fontSize: 10, color: SOFT, marginLeft: 'auto', whiteSpace: 'nowrap' }}>{toTime(b.start)} · {b.dur}m</span>
        </div>
        {fixed ? (
          <button aria-label={'Remove ' + text} onClick={() => apply(from, `Removed ${text}.`, { fixed: P.fixed.filter(f => f.id !== id) })}
            style={{ background: 'none', border: 'none', color: SOFT, cursor: 'pointer', fontSize: 16, padding: 4 }}>×</button>
        ) : (
          <button aria-label={(isDone ? 'Undo ' : 'Done: ') + text} aria-pressed={isDone} onClick={() => done(id)}
            style={{ width: 24, height: 24, flexShrink: 0, borderRadius: '50%', cursor: 'pointer', border: '1px solid ' + mc.accent, background: isDone ? mc.accent : 'transparent', color: (mc.onAccent || '#0a0908'), fontSize: 12 }}>{isDone ? '✓' : ''}</button>
        )}
      </div>
    )
  }

  const hours = []
  for (let t = Math.ceil(start / 60) * 60; t <= bed; t += 60) hours.push(t)

  return (
    <section style={{ background: mc.cardBg, border: '1px solid ' + mc.border, borderRadius: 14, padding: 14, textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 11, letterSpacing: '0.18em', color: TEXT }}>TODAY&apos;S PLAN</span>
        <button onClick={() => setSettings(!settings)} style={{ background: 'none', border: 'none', color: SOFT, fontFamily: 'inherit', fontSize: 11, cursor: 'pointer' }}>{P.wake} to {P.bed}</button>
      </div>

      {settings && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10, fontSize: 11, color: SOFT }}>
          <label>Wake <input type="time" value={P.wake} onChange={e => e.target.value && save({ wake: e.target.value })} style={input} /></label>
          <label>Bed <input type="time" value={P.bed} onChange={e => e.target.value && save({ bed: e.target.value })} style={input} /></label>
          <button style={btn()} onClick={() => { setSettings(false); apply(from, 'New hours.', { off: [] }) }}>Replan</button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        <button style={btn(true)} onClick={() => apply(from, `Up now, no problem. Replanned from ${toTime(from)}.`, {}, null, true)}>I overslept</button>
        <button style={btn()} onClick={() => apply(from, `Replanned from ${toTime(from)}.`)}>Replan from now</button>
        <button style={btn()} onClick={() => setAdding(!adding)}>+ Fixed event</button>
      </div>

      {adding && (
        <form onSubmit={addFixed} style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          <input aria-label="Event name" placeholder="Lunch, class, call" value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} style={{ ...input, flex: 1 }} />
          <input aria-label="Start time" type="time" required value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} style={input} />
          <input aria-label="Minutes" type="number" min="5" step="5" value={form.dur} onChange={e => setForm({ ...form, dur: e.target.value })} style={{ ...input, width: 70 }} />
          <button type="submit" style={btn(true)}>Add</button>
        </form>
      )}

      <div aria-live="polite" style={{ fontSize: 11, lineHeight: 1.7, color: SOFT, marginBottom: 12 }}>{day?.note}</div>

      {stuck.map(i => (
        <div key={i.id} style={{ border: '1px solid ' + mc.accent + '66', borderRadius: 10, padding: 10, marginBottom: 10, fontSize: 11, color: TEXT, lineHeight: 1.6 }}>
          {i.label} has been pushed {P.bumps[i.id]} days. Make it small or let it go.
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button style={btn(true)} onClick={() => apply(from, `15 minutes of ${i.label}. That counts.`, {}, { id: i.id, start: from, dur: 15 })}>15 min now</button>
            <button style={btn()} onClick={() => apply(from, `${i.label} is off the plan. Set new hours to bring it back.`, { off: [...P.off, i.id] })}>Drop from plan</button>
          </div>
        </div>
      ))}

      <div style={{ position: 'relative', height }}>
        {hours.map(t => (
          <div key={t} style={{ position: 'absolute', top: (t - start) * PX, left: 0, right: 0, borderTop: '1px solid var(--line)', fontSize: 9, color: SOFT }}>{toTime(t)}</div>
        ))}
        {P.fixed.map(f => card(f.id, { start: toMin(f.time), dur: f.dur }, f.label, '📌', true))}
        {S.habits.filter(h => blocks[h.id]).map(h => card(h.id, blocks[h.id], h.label, h.icon, false))}
        {now >= start && now <= bed && (
          <div style={{ position: 'absolute', left: 40, right: 0, top: (now - start) * PX, height: 2, background: mc.accent, zIndex: 3, pointerEvents: 'none' }} />
        )}
      </div>
    </section>
  )
}
