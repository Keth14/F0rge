// Home training plan: 12-week tenures that adapt from how sessions actually go.
export const TENURE_DAYS = 84
export const PHASES = [
  { name: 'Foundation', sets: 3, reps: '8-12', rest: 90 },
  { name: 'Build', sets: 4, reps: '8-12', rest: 75 },
  { name: 'Sharpen', sets: 4, reps: '10-15', rest: 60 },
]
// Each movement runs from easiest to hardest.
export const MOVES = {
  push: { area: 'chest', steps: ['Wall push-up', 'Incline push-up', 'Push-up', 'Feet-raised push-up', 'Archer push-up'] },
  press: { area: 'shoulders', steps: ['Pike hold', 'Incline pike push-up', 'Pike push-up', 'Feet-raised pike push-up', 'Wall handstand push-up negative'] },
  dips: { area: 'arms', steps: ['Bench dip, knees bent', 'Bench dip', 'Feet-raised bench dip', 'Parallel bar dip', 'Slow parallel bar dip'] },
  pull: { area: 'back', steps: ['Backpack row', 'Table row, knees bent', 'Table row', 'Negative pull-up', 'Pull-up'] },
  curl: { area: 'arms', steps: ['Light backpack curl', 'Backpack curl', 'Slow backpack curl', 'Chin-up negative', 'Chin-up'] },
  squat: { area: 'legs', steps: ['Chair squat', 'Squat', 'Backpack squat', 'Split squat', 'Bulgarian split squat'] },
  hinge: { area: 'legs', steps: ['Glute bridge', 'Single-leg glute bridge', 'Backpack Romanian deadlift', 'Single-leg Romanian deadlift', 'Nordic curl negative'] },
  core: { area: 'core', steps: ['Dead bug', 'Plank', 'Hollow hold', 'Hanging knee raise', 'Hanging leg raise'] },
  posture: { area: 'posture', steps: ['Wall angel', 'Prone Y raise', 'Prone Y-T-W', 'Backpack face pull', 'Slow backpack face pull'] },
  engine: { area: 'conditioning', steps: ['Brisk walk, 20 min', 'Jog and walk, 20 min', 'Steady run, 25 min', 'Run intervals, 8 x 1 min', 'Hill sprints, 10 rounds'] },
}
const WEEK = [
  { name: 'Rest and mobility', moves: ['posture'] },
  { name: 'Push', moves: ['push', 'press', 'dips', 'core'] },
  { name: 'Legs', moves: ['squat', 'hinge', 'core'] },
  { name: 'Pull', moves: ['pull', 'curl', 'posture', 'core'] },
  { name: 'Engine', moves: ['engine', 'core', 'posture'] },
  { name: 'Upper body', moves: ['push', 'pull', 'press', 'curl'] },
  { name: 'Legs and engine', moves: ['squat', 'hinge', 'engine'] },
]
export const AREAS = ['chest', 'shoulders', 'arms', 'back', 'core', 'legs', 'posture', 'conditioning']

export const emptyTrain = today => ({ start: today, tenure: 1, levels: {}, focus: [], logs: {}, overrides: {} })
export const dayIndex = (start, today) => Math.max(0, Math.round((Date.parse(today) - Date.parse(start)) / 864e5))

export function sessionFor(train, today) {
  const day = dayIndex(train.start, today)
  const phase = PHASES[Math.min(2, Math.floor(day / 28))]
  const plan = WEEK[new Date(today + 'T12:00:00').getDay()]
  const rest = plan.name.startsWith('Rest')
  // Every fourth week, and after a painful session, ease off.
  const last = Object.entries(train.logs).filter(([d]) => d < today).sort().pop()
  const easeOff = Math.floor(day / 7) % 4 === 3 || last?.[1].feel === 'pain'
  const base = easeOff ? Math.max(2, phase.sets - 1) : phase.sets
  const moves = [...plan.moves]
  // A chosen focus area gets an extra movement on training days that do not already have it.
  if (!rest) train.focus.forEach(a => {
    const extra = Object.keys(MOVES).find(k => MOVES[k].area === a && !moves.includes(k))
    if (extra && !moves.some(k => MOVES[k].area === a) && moves.length < 6) moves.push(extra)
  })
  return {
    name: plan.name, rest, easeOff, phase: phase.name, restSec: phase.rest, day: day + 1,
    items: moves.map(k => {
      const level = train.levels[k] ?? (k === 'push' || k === 'squat' ? 1 : 0)
      const focus = train.focus.includes(MOVES[k].area)
      return {
        key: k, focus, level, name: train.overrides[k] || MOVES[k].steps[level],
        sets: k === 'engine' || rest ? 1 : base + (focus && !easeOff ? 1 : 0),
        reps: k === 'engine' ? '' : /hold|Plank|Dead bug/.test(MOVES[k].steps[level]) ? '30-45 sec' : phase.reps,
      }
    }),
  }
}

const clamp = n => Math.max(0, Math.min(4, n))

/**
 * Record a finished session. A movement moves up after two easy sessions in a row
 * with every set done, and moves down after a hard session that was left unfinished.
 */
export function logSession(train, today, session, doneSets, feel) {
  const levels = { ...train.levels }
  const ease = { ...train.ease }
  const changes = []
  session.items.forEach(i => {
    const full = (doneSets[i.key] || 0) >= i.sets
    if (feel === 'easy' && full) ease[i.key] = (ease[i.key] || 0) + 1
    else ease[i.key] = 0
    let next = i.level
    if (ease[i.key] >= 2) { next = clamp(i.level + 1); ease[i.key] = 0 }
    if ((feel === 'hard' && !full) || feel === 'pain') next = clamp(i.level - 1)
    levels[i.key] = next
    if (next !== i.level) changes.push(`${MOVES[i.key].steps[i.level]} → ${MOVES[i.key].steps[next]}`)
  })
  return { train: { ...train, levels, ease, logs: { ...train.logs, [today]: { feel, done: doneSets, name: session.name } } }, changes }
}

/** When a tenure ends, the next one starts from the levels already earned. */
export function rollTenure(train, today) {
  if (dayIndex(train.start, today) < TENURE_DAYS) return train
  return { ...train, start: today, tenure: train.tenure + 1 }
}

/** Reads a coach reply such as "FOCUS: chest, back" and "LEVEL: push +1, squat -1". */
export function applyCoachReply(train, text) {
  const focusLine = /FOCUS\s*:\s*(.+)/i.exec(text)
  const levelLine = /LEVEL\s*:\s*(.+)/i.exec(text)
  const focus = focusLine ? AREAS.filter(a => focusLine[1].toLowerCase().includes(a)).slice(0, 3) : train.focus
  const levels = { ...train.levels }
  let n = 0
  if (levelLine) for (const [, k, d] of levelLine[1].toLowerCase().matchAll(/([a-z]+)\s*([+-]\s*1)/g)) {
    if (MOVES[k]) { levels[k] = clamp((levels[k] ?? 0) + Number(d.replace(/\s/g, ''))); n++ }
  }
  return { train: { ...train, focus, levels }, ok: !!focusLine || n > 0 }
}
