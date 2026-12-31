import { useState } from 'react'
import { shrink } from '../lib/photos'
import { field, label, note, pill } from './ui'
import { METALS, SECTIONS } from './world/theme'

export default function Customise({ S, setS, mc }) {
  const custom = S.custom || {}
  const set = patch => setS(s => ({ ...s, custom: { ...s.custom, ...patch } }))
  const order = [...(custom.order || []).filter(k => SECTIONS[k]), ...Object.keys(SECTIONS).filter(k => !custom.order?.includes(k))]
  const hidden = custom.hidden || []
  const [backup, setBackup] = useState('')
  const [msg, setMsg] = useState('')
  const move = (k, d) => {
    const i = order.indexOf(k), j = i + d
    if (j < 0 || j >= order.length) return
    const next = [...order]
    ;[next[i], next[j]] = [next[j], next[i]]
    set({ order: next })
  }
  const small = { width: 34, height: 34, borderRadius: '50%', border: '1px solid var(--line)', background: 'transparent', color: 'var(--ink)', cursor: 'pointer' }
  return (
    <div className="glass" style={{ background: mc.cardBg, padding: 16, textAlign: 'left' }}>
      <div className="title" style={{ fontSize: 20 }}>Make it yours</div>
      <span style={label}>Your name</span>
      <input aria-label="Your name" style={field} value={S.username} maxLength={24} onChange={e => setS(s => ({ ...s, username: e.target.value }))} />
      <span style={label}>Motto, engraved under your year piece</span>
      <input aria-label="Motto" style={field} value={custom.motto || ''} maxLength={40} onChange={e => set({ motto: e.target.value })} />
      <span style={label}>Metal</span>
      <div style={{ display: 'flex', gap: 10 }}>
        {Object.entries(METALS).map(([k, m]) => <button key={k} aria-label={m.name} aria-pressed={(custom.metal || 'auto') === k} onClick={() => set({ metal: k })}
          style={{ width: 40, height: 40, borderRadius: '50%', cursor: 'pointer', background: m.swatch, border: (custom.metal || 'auto') === k ? '3px solid var(--ink)' : '1px solid var(--line)' }} />)}
      </div>
      <span style={label}>Your window view (a photo of where you want to be)</span>
      <label style={{ ...pill(mc), display: 'inline-block' }}>
        Choose photo
        <input type="file" accept="image/*" style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} onChange={async e => { const f = e.target.files?.[0]; if (f) try { set({ window: await shrink(f, 320) }) } catch { setMsg('That image could not be read.') } }} />
      </label>
      {custom.window && <button style={{ ...pill(mc), marginLeft: 8 }} onClick={() => set({ window: null })}>Remove</button>}
      <span style={label}>Today screen: order and visibility</span>
      {order.map(k => (
        <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
          <span style={{ flex: 1, fontSize: 14, opacity: hidden.includes(k) ? .5 : 1 }}>{SECTIONS[k]}</span>
          <button style={small} aria-label={'Move ' + SECTIONS[k] + ' up'} onClick={() => move(k, -1)}>↑</button>
          <button style={small} aria-label={'Move ' + SECTIONS[k] + ' down'} onClick={() => move(k, 1)}>↓</button>
          <button style={{ ...pill(mc), padding: '6px 10px', width: 64 }} onClick={() => set({ hidden: hidden.includes(k) ? hidden.filter(x => x !== k) : [...hidden, k] })}>{hidden.includes(k) ? 'Show' : 'Hide'}</button>
        </div>
      ))}
      <div style={note}>Unlocks: a hound by the fire at 300 XP, rain at the window at 900 XP. You have {S.totalXP} XP.</div>
      <details style={{ marginTop: 12 }}>
        <summary style={{ cursor: 'pointer', fontSize: 13 }}>Backup and restore</summary>
        <div style={note}>Everything except photos, as text. Keep it somewhere safe before reinstalling or changing phones.</div>
        <button style={{ ...pill(mc), marginTop: 8 }} onClick={() => { const t = JSON.stringify({ ...S, pin: null }); setBackup(t); navigator.clipboard?.writeText(t).then(() => setMsg('Backup copied.'), () => setMsg('Select the text below and copy it.')) }}>Copy backup</button>
        <textarea aria-label="Backup text" style={{ ...field, height: 80, margin: '8px 0', fontSize: 11 }} value={backup} onChange={e => setBackup(e.target.value)} placeholder="Paste a backup here to restore" />
        <button style={pill(mc)} onClick={() => {
          try {
            const d = JSON.parse(backup)
            if (!d || !Array.isArray(d.habits) || typeof d.history !== 'object') throw new Error()
            if (window.confirm('Replace everything on this phone with the backup?')) setS(() => d)
          } catch { setMsg('That is not a FORGE backup.') }
        }}>Restore</button>
        <div aria-live="polite" style={note}>{msg}</div>
      </details>
    </div>
  )
}
