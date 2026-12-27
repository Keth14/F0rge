const GLASSES = 12 // 12 x 250 ml = 3 L

export default function Water({ S, setS, checks, toggleHabit, today }) {
  const stored = S.water?.date === today ? S.water.n : 0
  const n = checks.water ? GLASSES : stored
  function set(v) {
    const next = Math.max(0, Math.min(GLASSES, v))
    setS(s => ({ ...s, water: { date: today, n: next } }))
    if ((next === GLASSES) !== !!checks.water) toggleHabit('water')
  }
  const level = n / GLASSES
  const btn = { width: 44, height: 44, borderRadius: '50%', border: '1px solid #3b9ee8', cursor: 'pointer', fontSize: 20, fontFamily: 'inherit' }
  return (
    <div className="gloss" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 14, borderRadius: 24, background: '#3b9ee81a', border: '1px solid #3b9ee844' }}>
      <svg width="66" height="92" viewBox="0 0 66 92" aria-hidden="true">
        <defs><clipPath id="glass"><path d="M6 4h54l-6 80q-1 5-6 5H18q-5 0-6-5Z" /></clipPath></defs>
        <g clipPath="url(#glass)">
          <g style={{ transform: `translateY(${89 - level * 80}px)`, transition: 'transform .9s cubic-bezier(.22,1,.36,1)' }}>
            <path className="wave" d="M-66 0q16-6 33 0t33 0 33 0 33 0 33 0V100H-66Z" fill="#3b9ee8" opacity=".85" />
          </g>
        </g>
        <path d="M6 4h54l-6 80q-1 5-6 5H18q-5 0-6-5Z" fill="none" stroke="#8cc6f2" strokeWidth="2.5" />
        <path d="M14 12l4 66" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <div style={{ flex: 1, textAlign: 'left' }}>
        <div style={{ fontSize: 13, color: 'var(--ink)' }}>Water</div>
        <div style={{ fontSize: 11, color: 'var(--soft)', marginTop: 3 }}>{n} of {GLASSES} glasses · {(n * 0.25).toFixed(2)} L</div>
      </div>
      <button aria-label="Remove a glass" style={{ ...btn, background: 'transparent', color: 'var(--ink)' }} onClick={() => set(n - 1)}>−</button>
      <button className="gel" aria-label="Add a glass" style={{ ...btn, background: '#3b9ee8', color: '#04121f' }} onClick={() => set(n + 1)}>+</button>
    </div>
  )
}
