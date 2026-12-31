import { useState } from 'react'
import Sheet from '../Sheet'
import { PHASES, TENURE_DAYS, logSession, sessionFor } from '../../lib/program'
import { note, pill, field } from '../ui'

export default function Workout({ mc, train, today, onSave, onClose, onCheckIn }) {
  const [session] = useState(() => sessionFor(train, today))
  const [done, setDone] = useState(() => train.logs[today]?.done || {})
  const [changes, setChanges] = useState(null)
  const [editing, setEditing] = useState(null)

  function finish(feel) {
    const r = logSession(train, today, session, done, feel)
    onSave(r.train, Object.values(done).some(Boolean))
    setChanges(r.changes)
  }

  return (
    <Sheet title={session.name} mc={mc} onClose={onClose}>
      <div style={note}>Tenure {train.tenure} · day {session.day} of {TENURE_DAYS} · {session.phase}. Rest {session.restSec}s between sets.{session.easeOff ? ' Lighter today on purpose.' : ''}</div>
      {changes ? (
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 15, marginBottom: 8 }}>{train.logs[today]?.feel === 'pain' ? 'Saved. Skip anything that hurts, and see a doctor or physio if the pain stays.' : 'Session saved.'}</div>
          {changes.map(c => <div key={c} style={note}>Next time: {c}</div>)}
          {!changes.length && <div style={note}>Same movements next time. Two easy sessions in a row move you up.</div>}
          <button className="gel" style={{ ...pill(mc, true), marginTop: 14, width: '100%' }} onClick={onCheckIn}>Photo check-in</button>
        </div>
      ) : (
        <>
          {session.items.map(i => (
            <div key={i.key} style={{ borderTop: '1px solid var(--line)', padding: '12px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
                <span style={{ fontSize: 14.5, fontWeight: 600 }}>{i.name}{i.focus ? ' · focus' : ''}</span>
                <button onClick={() => setEditing(editing === i.key ? null : i.key)} style={{ background: 'none', border: 0, color: 'var(--soft)', fontFamily: 'inherit', fontSize: 11, cursor: 'pointer' }}>swap</button>
              </div>
              {editing === i.key && (
                <input autoFocus aria-label="Your own exercise" placeholder="Type your own exercise, or leave empty" defaultValue={train.overrides[i.key] || ''} style={{ ...field, margin: '6px 0' }}
                  onBlur={e => { onSave({ ...train, overrides: { ...train.overrides, [i.key]: e.target.value.trim() } }); onClose() }} />
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                {Array.from({ length: i.sets }, (_, n) => {
                  const on = (done[i.key] || 0) > n
                  return <button key={n} aria-pressed={on} aria-label={`${i.name} set ${n + 1}`} onClick={() => { setDone({ ...done, [i.key]: on ? n : n + 1 }); navigator.vibrate?.(8) }}
                    style={{ width: 36, height: 36, borderRadius: '50%', cursor: 'pointer', fontFamily: 'inherit', border: '1.5px solid ' + mc.accent, background: on ? mc.accent : 'transparent', color: on ? (mc.onAccent || '#0a0908') : 'var(--ink)' }}>{on ? '✓' : n + 1}</button>
                })}
                <span style={note}>{i.reps}</span>
              </div>
            </div>
          ))}
          <div style={{ ...note, margin: '8px 0' }}>Finish with how it felt. That is what changes your plan.</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[['easy', 'Easy'], ['right', 'Just right'], ['hard', 'Too hard'], ['pain', 'Something hurt']].map(([k, t]) => <button key={k} style={pill(mc, k === 'right')} onClick={() => finish(k)}>{t}</button>)}
          </div>
          <div style={{ ...note, marginTop: 10 }}>Phases: {PHASES.map(p => p.name).join(' → ')}. Stop any movement that causes sharp pain.</div>
        </>
      )}
    </Sheet>
  )
}
