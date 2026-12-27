export const GARDEN = { label: 'GARDEN', accent: '#23744a', onAccent: '#ffffff', bg: '#f5f0e4', cardBg: '#fffcf4', border: '#e2d8c2' }
export const INK = {
  night: { '--ink': '#ece8e4', '--soft': '#b3aaa3', '--faint': '#948b85', '--line': '#2c2724', '--card': '#14110f', '--info': '#7cb8ff', '--good': '#10b981' },
  day: { '--ink': '#241f18', '--soft': '#5d564a', '--faint': '#6d665a', '--line': '#ddd2bc', '--card': '#fffcf4', '--info': '#1d5fbf', '--good': '#0b6b4a' },
}
export const autoNight = () => { const h = new Date().getHours(); return h < 6 || h >= 18 }

// Line icons for the built-in habits; custom habits keep their own emoji.
export const ICONS = {
  train: 'M3 12h18M6 7v10M18 7v10M3 9v6M21 9v6',
  groom: 'M12 3a6 7 0 1 0 0 14a6 7 0 1 0 0-14M12 17v4M8 21h8M9 8l3-3',
  phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M4 4l16 16',
  deepwork: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 11.5v1',
  read: 'M12 6c-2-2-6-2-9-1v13c3-1 7-1 9 1c2-2 6-2 9-1V5c-3-1-7-1-9 1zM12 6v13',
  debrief: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4',
  interact: 'M4 5h16v11H10l-5 4v-4H4zM8 10h8',
  sleep: 'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z',
}
