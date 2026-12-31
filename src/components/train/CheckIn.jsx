import { useEffect, useState } from 'react'
import Sheet from '../Sheet'
import { AREAS, applyCoachReply, sessionFor } from '../../lib/program'
import { deletePhoto, getPhoto, photoDates, savePhoto, shrink } from '../../lib/photos'
import { field, label, note, pill } from '../ui'

export default function CheckIn({ mc, train, today, onSave, onClose }) {
  const [shots, setShots] = useState({ dates: [], first: null, now: null })
  const [error, setError] = useState('')
  const [reply, setReply] = useState('')
  const [msg, setMsg] = useState('')

  async function load() {
    const dates = (await photoDates()).sort()
    const first = dates.length ? await getPhoto(dates[0]) : null
    const now = dates.length ? await getPhoto(dates[dates.length - 1]) : null
    setShots({ dates, first, now })
  }
  useEffect(() => { load().catch(() => setError('Photos could not be opened on this device.')) }, [])

  async function take(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      await savePhoto(today, await shrink(file))
      setError('')
      await load()
    } catch { setError('That photo could not be saved. Try again.') }
  }

  const toggle = a => onSave({ ...train, focus: train.focus.includes(a) ? train.focus.filter(x => x !== a) : [...train.focus, a].slice(-3) })

  const prompt = () => {
    const logs = Object.entries(train.logs).sort().slice(-7).map(([d, l]) => `${d} ${l.name}: ${l.feel}`).join('; ')
    return `You are my training coach. I am attaching a current photo of myself. Recent sessions: ${logs || 'none yet'}. Today's plan: ${sessionFor(train, today).items.map(i => `${i.key}=${i.name}`).join(', ')}.\nGive short, respectful, practical feedback on training priorities, then end with exactly two lines:\nFOCUS: up to 3 of ${AREAS.join(', ')}\nLEVEL: movement +1 or -1 using these keys: push, press, dips, pull, curl, squat, hinge, core, posture, engine`
  }

  const frame = (src, caption) => (
    <figure style={{ margin: 0, flex: 1 }}>
      <div style={{ aspectRatio: '3/4', borderRadius: 16, overflow: 'hidden', background: 'var(--line)', display: 'grid', placeItems: 'center' }}>
        {src ? <img src={src} alt={caption} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={note}>No photo yet</span>}
      </div>
      <figcaption style={{ ...note, textAlign: 'center' }}>{caption}</figcaption>
    </figure>
  )

  return (
    <Sheet title="Check-in" mc={mc} onClose={onClose}>
      <div style={{ ...note, marginBottom: 10 }}>Same spot, same light, same pose. Photos are kept only on this phone. Skipping a day is fine.</div>
      <div style={{ display: 'flex', gap: 10 }}>
        {frame(shots.first, shots.dates[0] ? 'First · ' + shots.dates[0] : 'First')}
        {frame(shots.now, shots.dates.length ? 'Latest · ' + shots.dates[shots.dates.length - 1] : 'Latest')}
      </div>
      <label className="gel" style={{ ...pill(mc, true), display: 'block', textAlign: 'center', marginTop: 12 }}>
        Take today&apos;s photo
        <input type="file" accept="image/*" capture="user" onChange={take} style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} />
      </label>
      {shots.dates.includes(today) && <button style={{ ...note, background: 'none', border: 0, cursor: 'pointer' }} onClick={async () => { await deletePhoto(today); load() }}>Delete today&apos;s photo</button>}
      {error && <div role="alert" style={{ ...note, color: '#e5484d' }}>{error}</div>}

      <span style={label}>Looking at them, what should the plan push? Up to 3.</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {AREAS.map(a => <button key={a} aria-pressed={train.focus.includes(a)} style={{ ...pill(mc, train.focus.includes(a)), padding: '8px 12px' }} onClick={() => toggle(a)}>{a}</button>)}
      </div>

      <details style={{ marginTop: 14 }}>
        <summary style={{ cursor: 'pointer', fontSize: 13 }}>Ask an AI coach to read a photo</summary>
        <div style={note}>Optional. You copy the question, attach a photo in the Claude app yourself, and paste the answer here. A photo you attach there leaves your phone.</div>
        <button style={{ ...pill(mc), marginTop: 8 }} onClick={() => navigator.clipboard?.writeText(prompt()).then(() => setMsg('Question copied.'), () => setMsg('Copy failed on this device.'))}>Copy the question</button>
        <textarea aria-label="Coach reply" value={reply} onChange={e => setReply(e.target.value)} placeholder="Paste the reply here" style={{ ...field, height: 80, margin: '8px 0' }} />
        <button style={pill(mc)} onClick={() => {
          const r = applyCoachReply(train, reply)
          if (r.ok) { onSave(r.train); setReply(''); setMsg('Plan updated.') } else setMsg('No FOCUS or LEVEL line found in that reply.')
        }}>Update my plan</button>
        <div aria-live="polite" style={note}>{msg}</div>
      </details>
    </Sheet>
  )
}
