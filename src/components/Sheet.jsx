export default function Sheet({ title, mc, onClose, children }) {
  return (
    <div className="sheet-back" role="dialog" aria-modal="true" aria-label={title} onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', justifyContent: 'center', padding: 8 }}>
      <div className="glass" onClick={e => e.stopPropagation()} style={{ background: mc.cardBg, width: '100%', maxWidth: 420, padding: 18, textAlign: 'left', color: 'var(--ink)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span className="title" style={{ fontSize: 22 }}>{title}</span>
          <button onClick={onClose} aria-label="Close" style={{ background: 'var(--line)', border: 0, borderRadius: '50%', width: 32, height: 32, color: 'var(--ink)', cursor: 'pointer', fontSize: 16 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  )
}
