// The living header. Garden by day, forge by night; both react to today's progress.
const W = 360, H = 230

const skyFor = h => h < 7 ? ['#8fa8d8', '#f6c7a8', '#ffe3b8']
  : h < 16 ? ['#5fa8e6', '#a9d6f5', '#e6f4fb']
  : h < 18 ? ['#6a78c0', '#f0a58a', '#ffd9a0']
  : ['#0b1030', '#1b2250', '#3a3a6e']

const Pine = ({ x, y, s, c }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} fill={c}
    d="M0-34 8-20 4-20 12-7 6-7 14 6 2 6 2 12-2 12-2 6-14 6-6-7-12-7-4-20-8-20Z" />
)

function Flower({ x, y, done, hue, i }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="sway" style={{ animationDelay: `${i * -0.7}s` }}>
        <g className="grow" style={{ transform: `scale(${done ? 1 : 0.62})` }}>
          <path d="M0 0C-2-12 3-20 0-32" stroke="#2f6b3c" strokeWidth="2.4" fill="none" />
          <path d="M0-10C-9-10-11-17-11-17S-2-18 0-10ZM1-17C9-17 12-24 12-24S3-25 1-17Z" fill="#3f8a4c" />
          <g transform="translate(0 -35)">
            <g className="grow" style={{ transform: `scale(${done ? 1 : 0})` }}>
              {[0, 60, 120, 180, 240, 300].map(a => <ellipse key={a} cx="0" cy="-7" rx="4.6" ry="7.5" fill={hue} transform={`rotate(${a})`} />)}
              <circle r="4.2" fill="#ffd45e" /><circle cx="-1.2" cy="-1.2" r="1.4" fill="#fff3c4" />
            </g>
            {!done && <ellipse cy="1" rx="4" ry="6" fill="#6aa84f" />}
          </g>
        </g>
      </g>
    </g>
  )
}

const HUES = ['#f47c7c', '#c58cf2', '#ff9f68', '#6fa8ff', '#ff82b2', '#f6d04d', '#7ed0c3', '#ff6f91', '#a5b4fc']

function Garden({ habits, checks, hour }) {
  const [a, b, c] = skyFor(hour)
  const t = Math.min(1, Math.max(0, (hour - 6) / 12))
  const n = habits.length || 1
  const all = habits.length > 0 && habits.every(h => checks[h.id])
  return (
    <>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset=".55" stopColor={b} /><stop offset=".8" stopColor={c} /></linearGradient>
        <radialGradient id="sun"><stop offset="0" stopColor="#fffbe8" /><stop offset=".25" stopColor="#ffe28a" /><stop offset="1" stopColor="#ffe28a" stopOpacity="0" /></radialGradient>
        <linearGradient id="near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fbf62" /><stop offset="1" stopColor="#3d7f45" /></linearGradient>
        <linearGradient id="pond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} /><stop offset="1" stopColor={a} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#sky)" />
      <circle cx={40 + t * 280} cy={82 - Math.sin(t * Math.PI) * 52} r="38" fill="url(#sun)" />
      {[[30, 34, 1, 0], [190, 22, .7, -22], [270, 58, .85, -41]].map(([x, y, s, d]) => (
        <g key={x} className="drift" style={{ animationDelay: `${d}s` }}>
          <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity=".85">
            <ellipse rx="26" ry="9" /><circle cx="-8" cy="-6" r="10" /><circle cx="8" cy="-9" r="13" />
          </g>
        </g>
      ))}
      <path d="M0 132C50 96 90 100 140 122S250 92 360 118V230H0Z" fill="#a8cdb4" />
      <path d="M0 146C70 120 130 148 200 136S300 124 360 140V230H0Z" fill="#83b98c" />
      {[14, 30, 46, 300, 318, 336, 350].map((x, i) => <Pine key={x} x={x} y={136 + (i % 3) * 4} s={.55 + (i % 2) * .2} c={i % 2 ? '#3f7d57' : '#4f9066'} />)}
      <ellipse cx="180" cy="151" rx="92" ry="11" fill="url(#pond)" />
      <path className="shimmer" d="M130 149h34M186 154h42M158 158h20" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
      <g transform="translate(246 128)">
        <path d="M0 0h24v17H0Z" fill="#f3e2c7" /><path d="M-4 1 12-12 28 1Z" fill="#b5503f" /><path d="M9 7h7v10H9Z" fill="#7a4a35" />
      </g>
      <path d="M0 166C60 148 120 176 190 164S300 154 360 168V230H0Z" fill="url(#near)" />
      {habits.map((h, i) => <Flower key={h.id} i={i} x={22 + (i * (W - 44)) / Math.max(1, n - 1)} y={204 + (i % 2) * 16} done={!!checks[h.id]} hue={HUES[i % HUES.length]} />)}
      {all && [[90, 120], [250, 100]].map(([x, y]) => (
        <g key={x} className="flit"><g transform={`translate(${x} ${y})`} fill="#ff9f43"><ellipse cx="-4" rx="5" ry="3.5" /><ellipse cx="4" rx="5" ry="3.5" /></g></g>
      ))}
    </>
  )
}

const Flame = ({ d, fill, delay }) => <path className="flame" style={{ animationDelay: delay }} d={d} fill={fill} />

function Forge({ habits, checks }) {
  const n = habits.length || 1
  const done = habits.filter(h => checks[h.id]).length
  const heat = done / n
  const step = Math.min(16, 104 / n)
  return (
    <>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#15100f" /><stop offset="1" stopColor="#2a1c17" /></linearGradient>
        <pattern id="brick" width="40" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 .5H40M0 11.5H40M10 0V11M30 11V22" stroke="#000" strokeOpacity=".45" fill="none" />
        </pattern>
        <radialGradient id="glow"><stop offset="0" stopColor="#ff8a2a" stopOpacity=".75" /><stop offset=".5" stopColor="#d9480f" stopOpacity=".25" /><stop offset="1" stopColor="#d9480f" stopOpacity="0" /></radialGradient>
        <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d1440" /><stop offset="1" stopColor="#36427a" /></linearGradient>
        <linearGradient id="iron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8b8f99" /><stop offset=".35" stopColor="#474a52" /><stop offset="1" stopColor="#1d1e22" /></linearGradient>
        <linearGradient id="hot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff1b0" /><stop offset=".45" stopColor="#ff9a2e" /><stop offset="1" stopColor="#c2350b" /></linearGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#70757f" /><stop offset=".5" stopColor="#b9bec8" /><stop offset="1" stopColor="#4b4f57" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#wall)" /><rect width={W} height={H} fill="url(#brick)" />
      <g>
        <path d="M24 96V52a30 30 0 0 1 60 0v44Z" fill="url(#night)" stroke="#4a3328" strokeWidth="6" />
        <circle cx="66" cy="44" r="8" fill="#f4efd8" /><circle cx="62" cy="41" r="7" fill="#1a2250" />
        {[[36, 46], [48, 34], [44, 68], [72, 70], [58, 58], [33, 80]].map(([x, y], i) => <circle key={x} className="twinkle" style={{ animationDelay: `${i * -0.6}s` }} cx={x} cy={y} r="1.1" fill="#fff" />)}
        <path d="M54 26v70M24 66h60" stroke="#4a3328" strokeWidth="3" />
      </g>
      <circle className="breathe" cx="272" cy="128" r={80 + heat * 90} fill="url(#glow)" />
      <path d="M226 168v-60a46 46 0 0 1 92 0v60Z" fill="#090605" stroke="#6b4434" strokeWidth="9" />
      <path d="M222 108a50 50 0 0 1 100 0" stroke="#3a241c" strokeWidth="2" strokeDasharray="14 3" fill="none" />
      <g className="grow" style={{ transform: `scale(${0.35 + heat * 0.65})`, transformOrigin: '272px 168px' }}>
        <Flame delay="0s" fill="#c2350b" d="M238 168C232 138 252 132 252 108C264 122 266 126 270 88C286 108 282 122 292 112C292 134 312 140 306 168Z" />
        <Flame delay="-.4s" fill="#ff8a1f" d="M248 168C244 146 262 142 262 122C270 132 272 136 278 108C286 128 302 144 296 168Z" />
        <Flame delay="-.9s" fill="#ffd86b" d="M260 168C256 154 270 150 271 136C278 146 290 154 284 168Z" />
      </g>
      <rect x="218" y="166" width="108" height="9" rx="3" fill="#5a392b" />
      <path d="M0 196H360V230H0Z" fill="#120c0a" />
      <g>
        <path d="M128 160h62c10 0 22 2 30 8-12 2-22 6-30 10h-16l-4 10h-20l-4-10h-10c-4-8-6-12-8-18Z" fill="url(#iron)" />
        <path d="M146 188h28l10 14h-48Z" fill="url(#iron)" />
        <rect x="134" y="201" width="52" height="24" rx="3" fill="#3b2619" />
        <rect x="140" y="153" width="48" height="7" rx="2" fill={done ? 'url(#hot)' : 'url(#steel)'} />
        {done > 0 && <ellipse cx="164" cy="157" rx="40" ry="14" fill="url(#glow)" />}
      </g>
      <g transform="translate(16 120)">
        <rect x="-4" y="22" width={step * n + 6} height="5" rx="2" fill="#4a3022" />
        {habits.map((h, i) => {
          const hot = !!checks[h.id]
          return (
            <g key={h.id} transform={`translate(${i * step + step / 2} 0)`}>
              {hot && <ellipse cy="42" rx="11" ry="40" fill="url(#glow)" />}
              <rect x="-2" y="4" width="4" height="16" rx="1.5" fill="#6d4428" />
              <circle cy="4" r="3" fill="#c99a3d" /><rect x="-7" y="19" width="14" height="4" rx="1.5" fill="#c99a3d" />
              <path d="M-3.5 27h7v44L0 80l-3.5-9Z" fill={hot ? 'url(#hot)' : 'url(#steel)'} />
            </g>
          )
        })}
      </g>
      {Array.from({ length: 6 + done * 3 }, (_, i) => (
        <circle key={i} className="ember" cx={236 + ((i * 29) % 76)} cy={160 - ((i * 7) % 20)} r={1 + (i % 3) * .5} fill="#ffb347" style={{ animationDelay: `${-(i * 0.53) % 4}s`, animationDuration: `${3 + (i % 4) * .6}s` }} />
      ))}
    </>
  )
}

export default function Scene({ night, hour, habits, checks, name, onToggle }) {
  const done = habits.filter(h => checks[h.id]).length
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  return (
    <div style={{ position: 'relative', borderRadius: 18, overflow: 'hidden', boxShadow: '0 14px 34px #0004' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', width: '100%' }} role="img"
        aria-label={night ? `Forge: ${done} of ${habits.length} blades forged` : `Garden: ${done} of ${habits.length} flowers in bloom`}>
        {night ? <Forge habits={habits} checks={checks} /> : <Garden habits={habits} checks={checks} hour={hour} />}
      </svg>
      <button onClick={onToggle} aria-label={night ? 'Switch to garden' : 'Switch to forge'}
        style={{ position: 'absolute', top: 10, right: 10, width: 34, height: 34, borderRadius: '50%', border: '1px solid #fff5', background: '#0006', cursor: 'pointer', fontSize: 16 }}>
        {night ? '☀️' : '🌙'}
      </button>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'var(--card)' }}>
        <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 22, letterSpacing: '0.07em', color: 'var(--ink)' }}>{hello}, {name}</span>
        <span style={{ fontSize: 11, color: 'var(--soft)', whiteSpace: 'nowrap' }}>{done}/{habits.length} {night ? 'forged' : 'in bloom'}</span>
      </div>
    </div>
  )
}
