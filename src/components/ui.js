export const pill = (mc, strong) => ({
  padding: '11px 16px', borderRadius: 22, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 600,
  border: '1px solid ' + mc.accent + (strong ? '' : '66'),
  background: strong ? mc.accent : 'transparent', color: strong ? (mc.onAccent || '#0a0908') : 'var(--ink)',
})
export const field = { width: '100%', padding: 11, borderRadius: 14, border: '1px solid var(--line)', background: 'var(--card)', color: 'var(--ink)', fontFamily: 'inherit', fontSize: 14 }
export const label = { fontSize: 11, color: 'var(--soft)', display: 'block', margin: '10px 0 5px' }
export const note = { fontSize: 12, color: 'var(--soft)', lineHeight: 1.6 }
