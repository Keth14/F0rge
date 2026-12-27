export const GARDEN = { label: 'GARDEN', accent: '#23744a', onAccent: '#ffffff', bg: '#f5f0e4', cardBg: '#fffcf4', border: '#e2d8c2' }
export const INK = {
  night: { '--ink': '#ece8e4', '--soft': '#b3aaa3', '--faint': '#948b85', '--line': '#2c2724', '--card': '#14110f', '--info': '#7cb8ff', '--good': '#10b981' },
  day: { '--ink': '#241f18', '--soft': '#5d564a', '--faint': '#6d665a', '--line': '#ddd2bc', '--card': '#fffcf4', '--info': '#1d5fbf', '--good': '#0b6b4a' },
}
export const autoNight = () => { const h = new Date().getHours(); return h < 6 || h >= 18 }
