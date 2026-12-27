import { useState } from 'react'

// A book you open to write the day's debrief.
export default function Ledger({ night, comments, saveComment, history, today }) {
  const [open, setOpen] = useState(false)
  const past = Object.entries(history).filter(([d, v]) => d < today && v.comments?.debrief).sort((a, b) => b[0].localeCompare(a[0]))
  const cover = night ? '#5a2418' : '#2f6b4a'
  return (
    <div>
      {!open ? (
        <button className="book" onClick={() => setOpen(true)}
          style={{ display: 'block', width: '100%', padding: '18px 16px', borderRadius: '6px 14px 14px 6px', cursor: 'pointer', textAlign: 'left', border: 'none', borderLeft: '10px solid #0005', background: cover, boxShadow: 'inset 0 0 0 1px #e8c66a66, 0 6px 0 -1px #e9dfc8, 0 10px 18px #0004' }}>
          <span style={{ display: 'block', fontFamily: "'Forge Display',Georgia,serif", fontSize: 24, letterSpacing: '0.14em', color: '#f0d78c' }}>THE LEDGER</span>
          <span style={{ display: 'block', fontSize: 11, color: '#f5ead2', fontFamily: "'Forge Text',system-ui,sans-serif" }}>{comments.debrief ? 'Today is written.' : 'Today is blank.'} {past.length} earlier pages.</span>
        </button>
      ) : (
        <div className="page" style={{ background: '#f6eeda', color: '#2b2418', borderRadius: 10, padding: 16, borderLeft: `10px solid ${cover}`, boxShadow: '0 10px 24px #0004' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
            <span>{today}</span>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', color: '#2b2418', fontSize: 11 }}>close book</button>
          </div>
          <textarea aria-label="Today's debrief" value={comments.debrief || ''} onChange={e => saveComment('debrief', e.target.value)} placeholder="What was today for? What did it cost?"
            style={{ width: '100%', height: 140, marginTop: 8, border: 'none', outline: 'none', resize: 'none', fontFamily: 'Georgia,serif', fontSize: 15, lineHeight: '28px', color: '#2b2418', background: 'repeating-linear-gradient(transparent 0 27px,#c9b98f 27px 28px)' }} />
          {past.slice(0, 2).map(([d, v]) => <div key={d} style={{ fontSize: 11, marginTop: 8, lineHeight: 1.6, color: '#5c5036' }}>{d}: {v.comments.debrief}</div>)}
        </div>
      )}
    </div>
  )
}
