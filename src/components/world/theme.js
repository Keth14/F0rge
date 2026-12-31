export const GARDEN = { label: 'GARDEN', accent: '#23744a', onAccent: '#ffffff', bg: '#f5f0e4', cardBg: '#fffcf4', border: '#e2d8c2' }
export const INK = {
  night: { '--ink': '#ece8e4', '--soft': '#b3aaa3', '--faint': '#ada49e', '--line': '#2c2724', '--card': '#14110f', '--info': '#7cb8ff', '--good': '#10b981' },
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

export const METALS = {
  auto: { name: 'Default', swatch: 'conic-gradient(#f59e0b 50%, #23744a 0)' },
  gold: { name: 'Gold', swatch: '#d99a12', night: '#f2b632', day: '#7d5700' },
  rose: { name: 'Rose steel', swatch: '#d9668a', night: '#f58bab', day: '#a82e55' },
  jade: { name: 'Jade', swatch: '#1fa37a', night: '#4fd6a8', day: '#0b6b4a' },
  azure: { name: 'Azure', swatch: '#3b82f6', night: '#7cb8ff', day: '#1d55ad' },
  obsidian: { name: 'Obsidian', swatch: '#3d3a4a', night: '#c9c4e0', day: '#3d3a4a' },
}
export const SECTIONS = { scene: 'Scene', habits: 'Habits', water: 'Water', ledger: 'Ledger', plan: "Today's plan" }
