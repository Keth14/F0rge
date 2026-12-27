// Adaptive day plan: pure functions, no React, no storage.

// Water is all-day and sleep is the bedtime line, so neither gets a block.
const SKIP = new Set(['water', 'sleep'])
const META = {
  phone:    { dur: 90, min: 30, order: 0 },
  groom:    { dur: 20, min: 10, order: 1 },
  train:    { dur: 60, min: 20, order: 2 },
  deepwork: { dur: 90, min: 30, order: 3 },
  interact: { dur: 30, min: 15, order: 4 },
  read:     { dur: 30, min: 15, order: 5 },
  debrief:  { dur: 15, min: 10, order: 9 },
}
const CUSTOM = { dur: 30, min: 15, order: 6 }
const GAP = 10

export const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
export const toTime = n => String(Math.floor(n / 60) % 24).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0')
export const roundUp = (n, step = 5) => Math.ceil(n / step) * step
// A bedtime after midnight belongs to the same day.
export const bedMin = (wake, bed) => toMin(bed) <= toMin(wake) ? toMin(bed) + 1440 : toMin(bed)

export function itemsFor(habits, checks, off = []) {
  return habits
    .filter(h => !SKIP.has(h.id) && !checks[h.id] && !off.includes(h.id))
    .map(h => ({ id: h.id, label: h.label, icon: h.icon, xp: h.xp, locked: !!h.locked, ...(META[h.id] || CUSTOM) }))
    .sort((a, b) => a.order - b.order)
}

function freeGaps(from, to, busy) {
  const gaps = []
  let at = from
  for (const b of [...busy].sort((a, c) => a.start - c.start)) {
    if (b.start > at) gaps.push([at, Math.min(b.start - GAP, to)])
    at = Math.max(at, b.start + b.dur + GAP)
  }
  if (at < to) gaps.push([at, to])
  return gaps.filter(([a, z]) => z > a)
}

function place(items, gaps) {
  const free = gaps.map(g => [...g])
  const out = {}
  // The debrief closes the day, so it takes the latest slot that fits.
  const last = items.find(i => i.id === 'debrief')
  if (last) {
    const g = [...free].reverse().find(([a, z]) => z - a >= last.len)
    if (!g) return null
    out[last.id] = { start: g[1] - last.len, dur: last.len }
    g[1] -= last.len + GAP
  }
  for (const i of items) {
    if (i === last) continue
    const g = free.find(([a, z]) => z - a >= i.len)
    if (!g) return null
    out[i.id] = { start: g[0], dur: i.len }
    g[0] += i.len + GAP
  }
  return out
}

/**
 * Fit items between `from` and `to` around busy blocks.
 * Shrinks optional items first, then core ones, and only then moves items to tomorrow.
 */
export function replan(items, from, to, busy = []) {
  const gaps = freeGaps(from, to, busy)
  let list = items.map(i => ({ ...i, len: i.dur }))
  const later = []
  const shrinkOrder = [...list].sort((a, b) => a.locked - b.locked || a.xp - b.xp)
  let blocks = place(list, gaps)
  for (const s of shrinkOrder) {
    if (blocks) break
    s.len = s.min
    blocks = place(list, gaps)
  }
  for (const s of shrinkOrder) {
    if (blocks) break
    list = list.filter(i => i !== s)
    later.push(s.id)
    blocks = place(list, gaps)
  }
  const shorter = blocks ? list.filter(i => i.len < i.dur).map(i => i.id) : []
  return { blocks: blocks || {}, later, shorter }
}
