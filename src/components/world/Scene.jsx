// The living header. Garden by day, forge by night; both react to today's progress.
const W = 360, H = 230

const skyFor = h => h < 7 ? ['#8fa8d8', '#f6c7a8', '#ffe3b8']
  : h < 16 ? ['#5fa8e6', '#a9d6f5', '#e6f4fb']
  : h < 18 ? ['#6a78c0', '#f0a58a', '#ffd9a0']
  : ['#0b1030', '#1b2250', '#3a3a6e']

// Stable pseudo-random so the scenery never reshuffles between renders.
const rnd = i => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v) }
const range = n => Array.from({ length: n }, (_, i) => i)

const Pine = ({ x, y, s, c }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-1.5 6h3v8h-3Z" fill="#5a3d2b" />
    <path d="M0-36C3-30 6-27 10-23 7-23 5-23 4-24 7-18 11-15 14-11 10-11 8-11 6-13 9-6 14-3 17 3 10 7-10 7-17 3-14-3-9-6-6-13-8-11-10-11-14-11-11-15-7-18-4-24-5-23-7-23-10-23-6-27-3-30 0-36Z" fill={c} />
    <path d="M0-36C3-30 6-27 10-23 7-23 5-23 4-24 7-18 11-15 14-11 10-11 8-11 6-13 9-6 14-3 17 3 12 5 6 6 0 6Z" fill="#000" opacity=".16" />
  </g>
)

const Tree = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="4" cy="1" rx="20" ry="3.5" fill="#000" opacity=".16" />
    <path d="M-3 0C-1-8-2-14-2-20H2C2-13 1-8 3 0Z" fill="#6b4630" />
    <path d="M0-14 9-24M0-18-8-26" stroke="#6b4630" strokeWidth="1.6" />
    <g className="sway">
      {[[0, -40, 15, '#3f8a4c'], [-13, -30, 11, '#3f8a4c'], [13, -31, 12, '#35794a'], [-4, -33, 12, '#57a455'], [6, -43, 10, '#6bb65c'], [-8, -45, 7, '#86c86a']].map(([cx, cy, r, f]) => <circle key={cx} cx={cx} cy={cy} r={r} fill={f} />)}
      {range(14).map(i => <circle key={i} cx={rnd(i + 3) * 34 - 17} cy={-28 - rnd(i + 40) * 24} r="1.1" fill="#b6e08a" opacity=".8" />)}
    </g>
  </g>
)

const HUES = [['#ff8f8f', '#e0525f'], ['#d3a6ff', '#9a63d8'], ['#ffb27a', '#ee7a3c'], ['#8fbdff', '#4c82e0'], ['#ffa3c8', '#e2588f'], ['#ffe27a', '#f0b429'], ['#98e2d6', '#3fae9d'], ['#ff93ab', '#e24a6c'], ['#c2ccff', '#7d8ae0']]

function Head({ kind, pair: [light, dark] }) {
  if (kind === 1) return ( // tulip
    <g>
      <path d="M-8-9C-10 3-5 8 0 8S10 3 8-9L4-4 0-11-4-4Z" fill={dark} />
      <path d="M0-11C-6-5-6 4 0 8 6 4 6-5 0-11Z" fill={light} />
    </g>
  )
  const petals = kind === 2 ? 12 : 6
  return (
    <g>
      {range(petals).map(k => <ellipse key={k} cy="-6.5" rx={kind === 2 ? 2.4 : 4.6} ry="7" fill={k % 2 ? dark : light} transform={`rotate(${(k * 360) / petals})`} />)}
      <circle r="4" fill="#f2a93b" /><circle r="2.4" fill="#ffd45e" /><circle cx="-1" cy="-1" r="1" fill="#fff3c4" />
    </g>
  )
}

function Flower({ x, y, done, i }) {
  const tall = 28 + (i % 3) * 5
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="1" rx="9" ry="2.4" fill="#000" opacity=".18" />
      <g className="sway" style={{ animationDelay: `${i * -0.7}s` }}>
        <g className="grow" style={{ transform: `scale(${done ? 1 : 0.6})` }}>
          <path d={`M0 0C-3-${tall * .4} 3-${tall * .65} 0-${tall}`} stroke="#2c6a39" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M0-8C-8-8-13-15-13-19-6-19-1-15 0-8ZM1-14C8-13 13-18 14-23 7-23 2-20 1-14Z" fill="#4c9a52" />
          <g transform={`translate(0 ${-tall - 2})`}>
            <g className="grow" style={{ transform: `scale(${done ? 1 : 0})` }}><Head kind={i % 3} pair={HUES[i % HUES.length]} /></g>
            {!done && <path d="M0-6C5-2 4 4 0 4S-5-2 0-6Z" fill="#8ec46a" />}
          </g>
        </g>
      </g>
    </g>
  )
}

const Cloud = ({ x, y, s, d }) => (
  <g className="drift" style={{ animationDelay: `${d}s` }}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-30 6C-38 6-36-6-26-5-26-16-10-20-4-11 0-24 22-21 21-8 34-10 36 6 24 6Z" fill="#fff" opacity=".93" />
      <path d="M-30 6H24C30 6 33 3 32 0 22 4-18 4-34 0-35 3-34 6-30 6Z" fill="#c9ddf3" opacity=".8" />
    </g>
  </g>
)

function Garden({ habits, checks, hour }) {
  const [a, b, c] = skyFor(hour)
  const dusk = hour >= 18 || hour < 6
  const t = Math.min(1, Math.max(0, (hour - 6) / 12))
  const sx = 40 + t * 280, sy = 84 - Math.sin(t * Math.PI) * 50
  const n = habits.length || 1
  const all = habits.length > 0 && habits.every(h => checks[h.id])
  return (
    <>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset=".42" stopColor={b} /><stop offset=".66" stopColor={c} /></linearGradient>
        <radialGradient id="sun"><stop offset="0" stopColor="#fffdf0" /><stop offset=".16" stopColor="#fff0a8" /><stop offset=".22" stopColor="#ffe28a" stopOpacity=".55" /><stop offset="1" stopColor="#ffe28a" stopOpacity="0" /></radialGradient>
        <linearGradient id="far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7f9fc4" /><stop offset="1" stopColor="#c4dbe0" /></linearGradient>
        <linearGradient id="mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7eb592" /><stop offset="1" stopColor="#5f9b72" /></linearGradient>
        <linearGradient id="near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#97cf6b" /><stop offset=".5" stopColor="#62a752" /><stop offset="1" stopColor="#2f6e3c" /></linearGradient>
        <linearGradient id="pond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} /><stop offset="1" stopColor={a} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#sky)" />
      {dusk && range(30).map(i => <circle key={i} className="twinkle" cx={rnd(i) * W} cy={rnd(i + 90) * 80} r={.5 + rnd(i + 7)} fill="#fff" style={{ animationDelay: `${-rnd(i) * 3}s` }} />)}
      {!dusk && <>
        <circle cx={sx} cy={sy} r="62" fill="url(#sun)" />
        <g className="breathe" stroke="#fff6c8" strokeWidth="1.4" strokeLinecap="round" opacity=".7">
          {range(12).map(i => <path key={i} d="M0-17v-7" transform={`translate(${sx} ${sy}) rotate(${i * 30})`} />)}
        </g>
      </>}
      <Cloud x={62} y={40} s={.85} d={0} /><Cloud x={212} y={26} s={.55} d={-22} /><Cloud x={290} y={66} s={.7} d={-41} />
      <g className="drift" stroke="#2c3e5c" strokeWidth="1.3" fill="none" strokeLinecap="round">
        <path d="M128 52q4-5 8 0 4-5 8 0M150 66q3-4 6 0 3-4 6 0M110 68q3-3 5 0 3-3 5 0" />
      </g>
      <path d="M0 128 46 88 70 106 112 72 158 114 190 98 214 112 262 76 306 112 332 96 360 114V180H0Z" fill="url(#far)" />
      <path d="M100 82 112 72 126 84 118 82 112 88 107 81ZM250 85 262 76 275 86 267 85 262 91 257 84Z" fill="#fff" opacity=".85" />
      <path d="M0 140C40 112 84 116 128 134S234 108 292 122 340 134 360 126V190H0Z" fill="url(#mid)" />
      {range(26).map(i => <Pine key={i} x={rnd(i + 11) * 130 + (i % 2 ? 230 : 0)} y={136 + rnd(i + 60) * 8} s={.24 + rnd(i) * .16} c={i % 3 ? '#3d7652' : '#4d8a5e'} />)}
      <path d="M0 152C60 134 130 160 200 146S310 140 360 150V230H0Z" fill="#71ad5c" />
      <ellipse cx="170" cy="163" rx="94" ry="14" fill="#4f8d52" /><ellipse cx="170" cy="162" rx="90" ry="12" fill="url(#pond)" />
      <path d="M128 163c14 8 30 8 40 0ZM196 164c8 6 18 6 26 0Z" fill="#35684a" opacity=".35" />
      <path className="shimmer" d="M112 160h30M178 166h46M150 170h24M206 158h18" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
      {[[108, 165], [222, 168], [236, 162]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><ellipse rx="7" ry="2.6" fill="#4c9a52" /><circle cx="1" cy="-1.5" r="1.8" fill="#ffc2da" /></g>)}
      <g transform="translate(268 130)">
        <ellipse cx="18" cy="27" rx="28" ry="4" fill="#000" opacity=".18" />
        <path d="M24-10h6v12h-6Z" fill="#8a5644" />
        {[0, 1, 2].map(i => <circle key={i} className="smoke" cx="27" cy="-14" r="4" fill="#fff" style={{ animationDelay: `${i * -1.6}s` }} />)}
        <path d="M2 6h32v20H2Z" fill="#f5e6cc" /><path d="M24 6h10v20H24Z" fill="#000" opacity=".12" />
        <path d="M-4 8 18-12 40 8Z" fill="#b8503e" /><path d="M18-12 40 8H30Z" fill="#000" opacity=".2" />
        <path d="M13 14h9v12h-9Z" fill="#6e4330" />
        <path d="M5 11h6v6H5ZM26 11h6v6h-6Z" fill={dusk ? '#ffd45e' : '#8fc4e8'} stroke="#6e4330" />
      </g>
      <Tree x={36} y={170} s={1.05} /><Tree x={66} y={158} s={.6} /><Tree x={334} y={166} s={.75} />
      <path d="M0 176C50 160 116 188 190 176S304 166 360 178V230H0Z" fill="url(#near)" />
      <path d="M262 156C248 172 196 178 190 196S208 220 200 230H232C236 212 214 204 220 192S262 178 278 156Z" fill="#e8d3a2" opacity=".85" />
      {range(120).map(i => { const x = rnd(i + 5) * W, y = 182 + rnd(i + 200) * 46; return <path key={i} d={`M${x} ${y}q-1-5-3-7M${x} ${y}q0-6 1-9M${x} ${y}q1-4 4-6`} stroke={i % 3 ? '#2e6b38' : '#b5e07f'} strokeWidth=".9" fill="none" opacity=".75" /> })}
      {range(34).map(i => <circle key={i} cx={rnd(i + 300) * W} cy={184 + rnd(i + 400) * 42} r="1.3" fill={['#fff', '#ffe27a', '#ffb3d1'][i % 3]} />)}
      {habits.map((h, i) => <Flower key={h.id} i={i} x={22 + (i * (W - 44)) / Math.max(1, n - 1)} y={206 + (i % 2) * 16} done={!!checks[h.id]} />)}
      {all && [[90, 130, '#ff9f43'], [250, 108, '#c58cf2'], [180, 190, '#6fa8ff']].map(([x, y, f]) => (
        <g key={x} className="flit"><g transform={`translate(${x} ${y})`}><g className="flap" fill={f}><path d="M0 0C-9-10-13 0-7 2-11 8-3 9 0 2ZM0 0C9-10 13 0 7 2 11 8 3 9 0 2Z" /></g><path d="M0-3v8" stroke="#3a2a22" strokeWidth="1.2" /></g></g>
      ))}
    </>
  )
}

const Flame = ({ d, fill, delay }) => <path className="flame" style={{ animationDelay: delay }} d={d} fill={fill} />

function Forge({ habits, checks, windowPhoto, xp }) {
  const n = habits.length || 1
  const done = habits.filter(h => checks[h.id]).length
  const heat = done / n
  const step = Math.min(16, 104 / n)
  const arch = range(11).map(i => 180 + i * (180 / 11))
  const pol = (r, deg) => `${272 + r * Math.cos(deg * Math.PI / 180)} ${108 + r * Math.sin(deg * Math.PI / 180)}`
  return (
    <>
      <defs>
        <radialGradient id="glow"><stop offset="0" stopColor="#ff8a2a" stopOpacity=".7" /><stop offset=".45" stopColor="#e0540f" stopOpacity=".26" /><stop offset="1" stopColor="#d9480f" stopOpacity="0" /></radialGradient>
        <radialGradient id="vig" cx=".68" cy=".62" r=".8"><stop offset=".35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".72" /></radialGradient>
        <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1038" /><stop offset="1" stopColor="#40508c" /></linearGradient>
        <linearGradient id="iron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c3c8d2" /><stop offset=".12" stopColor="#7b808b" /><stop offset=".5" stopColor="#3d4048" /><stop offset="1" stopColor="#141519" /></linearGradient>
        <linearGradient id="hot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6c4" /><stop offset=".4" stopColor="#ffab33" /><stop offset="1" stopColor="#cc3a0a" /></linearGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5d626c" /><stop offset=".48" stopColor="#e3e7ee" /><stop offset=".52" stopColor="#8d929c" /><stop offset="1" stopColor="#4b4f57" /></linearGradient>
        <linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3a2416" /><stop offset=".6" stopColor="#6b4329" /><stop offset="1" stopColor="#7d4a28" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="#0e0908" />
      {range(18 * 11).map(i => {
        const row = Math.floor(i / 11), col = i % 11
        const shade = 14 + rnd(i) * 9
        return <rect key={i} x={col * 38 - (row % 2) * 19} y={row * 11.5} width="36.5" height="10" rx="1.6" fill={`hsl(${12 + rnd(i + 50) * 10} 24% ${shade}%)`} />
      })}
      <g>
        <path d="M18 98V52a36 36 0 0 1 72 0v46Z" fill="#54413a" />
        <path d="M25 96V53a29 29 0 0 1 58 0v43Z" fill="url(#night)" />
        {windowPhoto ? <image href={windowPhoto} x="25" y="24" width="58" height="72" preserveAspectRatio="xMidYMid slice" clipPath="url(#win)" /> : <>
        
        <circle cx="68" cy="44" r="14" fill="#f4efd8" opacity=".14" /><circle cx="68" cy="44" r="8" fill="#f7f1da" /><circle cx="65.5" cy="42" r="2" fill="#d9d2b8" /><circle cx="71" cy="47" r="1.3" fill="#d9d2b8" />
        {[[34, 46], [46, 34], [42, 66], [76, 72], [60, 62], [32, 82], [50, 52], [68, 84]].map(([x, y], i) => <circle key={x} className="twinkle" style={{ animationDelay: `${i * -0.6}s` }} cx={x} cy={y} r={i % 3 ? .8 : 1.3} fill="#fff" />)}
        <path d="M25 90l9-11 7 7 11-15 14 17 8-8 9 10v6H25Z" fill="#0b0f26" />
        </>}
        <clipPath id="win"><path d="M25 96V53a29 29 0 0 1 58 0v43Z" /></clipPath>
        {xp >= 900 && <g clipPath="url(#win)" stroke="#bcd6ff" strokeOpacity=".7">{range(26).map(i => <path key={i} className="rain" style={{ animationDelay: `${-rnd(i)}s` }} d={`M${26 + rnd(i + 4) * 56} ${20 + rnd(i + 9) * 70}l-2 7`} />)}</g>}
        <path d="M54 24v72M25 62h58" stroke="#2e211c" strokeWidth="3" /><path d="M16 98h76v6H16Z" fill="#6a534a" />
      </g>
      <g stroke="#6d707a" strokeWidth="1.4" fill="none">{range(6).map(i => <ellipse key={i} cx="108" cy={4 + i * 7} rx={i % 2 ? 1.2 : 3} ry="4.6" />)}</g>
      <g className="lantern">
        <circle className="breathe" cx="108" cy="58" r="34" fill="url(#glow)" />
        <path d="M100 48h16l-2-6h-12ZM101 70h14v4h-14Z" fill="#2b2522" /><path d="M101 48h14v22h-14Z" fill="#ffd27a" opacity=".92" /><path d="M101 48v22M108 48v22M115 48v22" stroke="#2b2522" strokeWidth="1.6" />
      </g>
      <g>
        <path d="M130 40h62v4h-62Z" fill="url(#wood)" />
        <path d="M138 44h3v32h-3Z" fill="#7d4a28" /><path d="M132 70h15v11h-15Z" fill="url(#iron)" />
        <path d="M160 44l-4 30 3 8M164 44l4 30-3 8" stroke="#8b8f99" strokeWidth="2" fill="none" /><circle cx="162" cy="60" r="1.6" fill="#c3c8d2" />
        <path d="M181 44h3v30h-3Z" fill="#7d4a28" /><path d="M174 46c6-2 12 0 16 6l-7 1v5c-5 0-9-4-9-12Z" fill="url(#iron)" />
      </g>
      <circle className="breathe" cx="272" cy="136" r={90 + heat * 90} fill="url(#glow)" />
      <path d="M222 172v-64a50 50 0 0 1 100 0v64Z" fill="#4a342b" />
      {arch.map((d, i) => <path key={d} d={`M${pol(52, d + .8)}A52 52 0 0 1 ${pol(52, d + 15.6)}L${pol(38, d + 15.6)}A38 38 0 0 0 ${pol(38, d + .8)}Z`} fill={`hsl(16 22% ${24 + rnd(i + 8) * 12}%)`} />)}
      {range(8).map(i => <rect key={i} x={i % 2 ? 220 : 310} y={109 + Math.floor(i / 2) * 16} width="14" height="14.5" rx="1.5" fill={`hsl(16 22% ${24 + rnd(i + 20) * 12}%)`} />)}
      <path d="M236 172v-64a36 36 0 0 1 72 0v64Z" fill="#080403" />
      <ellipse cx="272" cy="160" rx="36" ry="30" fill="url(#glow)" />
      <g className="grow" style={{ transform: `scale(${0.38 + heat * 0.62})`, transformOrigin: '272px 166px' }}>
        <Flame delay="0s" fill="#b52f08" d="M237 168C230 146 248 140 243 120C256 130 256 138 259 128C262 108 276 104 270 86C290 102 280 122 290 126C294 120 296 114 295 108C308 124 296 136 304 142C310 150 308 162 306 168Z" />
        <Flame delay="-.4s" fill="#ff7d14" d="M246 168C240 150 256 146 254 130C262 138 263 142 266 132C268 122 276 118 276 108C288 122 280 134 286 142C290 138 292 134 292 130C302 146 298 160 296 168Z" />
        <Flame delay="-.9s" fill="#ffc233" d="M256 168C250 154 264 150 265 134C272 144 271 148 275 148C278 144 278 140 278 136C290 150 290 160 286 168Z" />
        <Flame delay="-.2s" fill="#fff3bd" d="M264 168C262 160 270 158 271 148C276 156 282 160 279 168Z" />
      </g>
      {range(22).map(i => <ellipse key={i} className={i % 3 ? 'twinkle' : undefined} style={{ animationDelay: `${-rnd(i) * 3}s` }} cx={240 + rnd(i) * 64} cy={165 + rnd(i + 30) * 7} rx={2.5 + rnd(i + 2) * 2.5} ry="2.4" fill={['#2a1410', '#ff6a12', '#ffb02e', '#471a10'][i % 4]} />)}
      <path d="M214 172h116v10H214Z" fill="#5d443a" /><path d="M214 172h116v2.5H214Z" fill="#c2713c" opacity=".7" />
      <path d="M0 194H360V230H0Z" fill="#150e0c" />
      {range(24).map(i => { const row = Math.floor(i / 8), col = i % 8; return <rect key={i} x={col * 50 - row * 17} y={195 + row * 12} width="48" height="11" rx="2" fill={`hsl(16 16% ${9 + rnd(i + 70) * 6}%)`} /> })}
      <ellipse cx="262" cy="206" rx="96" ry="18" fill="url(#glow)" opacity={.45 + heat * .55} />
      <g>
        <ellipse cx="166" cy="224" rx="48" ry="6" fill="#000" opacity=".55" />
        <path d="M142 195h42l4 28q-25 7-50 0Z" fill="url(#wood)" />
        <path d="M150 199l-2 24M163 200v25M177 199l2 24" stroke="#2a180e" strokeWidth="1" /><path d="M141 206q22 5 45 0M139 217q25 6 49 0" stroke="#2f3138" strokeWidth="3" fill="none" />
        <ellipse cx="163" cy="195" rx="21" ry="3.5" fill="#9a6a44" />
        <path d="M118 165c10-1 14-4 18-5h60v9c-12 1-18 5-22 11-2 4-2 7 0 10l8 6h-40l8-6c2-3 1-7-3-10-6-6-17-10-29-15Z" fill="url(#iron)" />
        <path d="M136 160h60" stroke="#e8ebf2" strokeWidth="1.2" /><path d="M196 163v6c-12 1-18 5-22 11-2 4-2 7 0 10l8 6" stroke="#ff9a3c" strokeOpacity=".75" strokeWidth="1.3" fill="none" />
        <path d="M145 154h40l9 3-9 3h-40Z" fill={done ? 'url(#hot)' : 'url(#steel)'} />
        {done > 0 && <ellipse className="breathe" cx="168" cy="157" rx="46" ry="17" fill="url(#glow)" />}
      </g>
      <g transform="translate(206 0)">
        <ellipse cx="0" cy="224" rx="17" ry="4" fill="#000" opacity=".5" />
        <path d="M-13 196c-4 8-4 18 0 27h26c4-9 4-19 0-27Z" fill="url(#wood)" />
        <path d="M-15 203h30M-15 216h30" stroke="#2f3138" strokeWidth="2.4" /><ellipse cy="196" rx="13" ry="3" fill="#2a4658" />
        {[0, 1, 2].map(i => <circle key={i} className="smoke" cx={-5 + i * 5} cy="192" r="3.5" fill="#cfd6de" style={{ animationDelay: `${i * -1.3}s` }} />)}
      </g>
      <g transform="translate(12 118)">
        <ellipse cx={step * n / 2 + 1} cy="103" rx={step * n / 2 + 8} ry="4" fill="#000" opacity=".5" />
        <path d={`M-3 22v80M${step * n + 3} 22v80`} stroke="#4a2f1f" strokeWidth="5" />
        {habits.map((h, i) => {
          const hot = !!checks[h.id]
          return (
            <g key={h.id} transform={`translate(${i * step + step / 2} 0)`}>
              {hot && <ellipse cy="52" rx="11" ry="40" fill="url(#glow)" />}
              <circle cy="3" r="3.2" fill="#d9ab4a" /><rect x="-2" y="5" width="4" height="15" rx="1.5" fill="#54321f" />
              <path d="M-2 8l4 2M-2 12l4 2M-2 16l4 2" stroke="#a9713f" strokeWidth=".8" />
              <path d="M-4 29h8v45L0 86l-4-12Z" fill={hot ? 'url(#hot)' : 'url(#steel)'} />
              <path d="M0 31v44" stroke={hot ? '#fff6c4' : '#3f434b'} strokeWidth=".9" />
              <path d="M-7 20q7-3 14 0v3q-7-2-14 0Z" fill="#d9ab4a" />
            </g>
          )
        })}
        <path d={`M-7 24h${step * n + 14}v6h-${step * n + 14}Z`} fill="url(#wood)" />
        <path d={`M-7 78h${step * n + 14}v5h-${step * n + 14}Z`} fill="url(#wood)" opacity=".92" />
      </g>
      {xp >= 300 && (
        <g transform="translate(300 205)">
          <ellipse cy="10" rx="30" ry="5" fill="#000" opacity=".5" />
          <g className="breathe-body"><path d="M-22 8C-24-6-10-10 4-8 14-6 20 0 20 8Z" fill="#8a5a36" /><circle cx="17" cy="-1" r="9" fill="#9a6a44" /><path d="M11-7c-4 1-5 8-2 11 3-2 5-7 4-10ZM22-8c5 0 7 6 5 10-4-1-6-6-6-9Z" fill="#5e3a22" /><circle cx="26" cy="2" r="2" fill="#1d120c" /><path d="M16-2q2 2 4 0" stroke="#1d120c" fill="none" /><path d="M-22 6c-8 0-10 4-8 6 6 2 12 0 14-2Z" fill="#7a4d2e" /></g>
        </g>
      )}
      <rect width={W} height={H} fill="url(#vig)" />
      {range(10 + done * 4).map(i => <circle key={i} className="ember" cx={240 + rnd(i) * 66} cy={162 - rnd(i + 9) * 34} r={.6 + rnd(i + 17) * 1.3} fill={i % 3 ? '#ffb347' : '#ffe9a8'} style={{ animationDelay: `${-rnd(i + 5) * 4}s`, animationDuration: `${2.6 + rnd(i + 3) * 2}s` }} />)}
    </>
  )
}

export default function Scene({ night, hour, habits, checks, name, onToggle, windowPhoto, xp = 0 }) {
  const done = habits.filter(h => checks[h.id]).length
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  return (
    <div style={{ position: 'relative', borderRadius: 28, overflow: 'hidden', border: '1px solid var(--rim)', boxShadow: '0 18px 40px #0005, inset 0 1px 0 var(--shine)' }}>
      <svg viewBox={`0 0 ${W} ${H + 46}`} style={{ display: 'block', width: '100%' }} role="img"
        aria-label={night ? `Forge: ${done} of ${habits.length} blades forged` : `Garden: ${done} of ${habits.length} flowers in bloom`}>
        <rect width={W} height={H + 46} fill={night ? '#150e0c' : '#2f6e3c'} />
        {night ? <Forge habits={habits} checks={checks} windowPhoto={windowPhoto} xp={xp} /> : <Garden habits={habits} checks={checks} hour={hour} />}
        {!night && windowPhoto && <g transform="translate(150 70)"><rect x="-2" y="-2" width="64" height="50" rx="5" fill="#8a5a36" /><image href={windowPhoto} width="60" height="46" preserveAspectRatio="xMidYMid slice" /><path d="M14 48v30M46 48v30" stroke="#6b4630" strokeWidth="3" /></g>}
      </svg>
      <button onClick={onToggle} aria-label={night ? 'Switch to garden' : 'Switch to forge'}
        style={{ position: 'absolute', top: 10, right: 10, width: 34, height: 34, borderRadius: '50%', border: '1px solid #fff5', background: '#0006', cursor: 'pointer', fontSize: 16 }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffe7a3" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" style={{ display: 'block', margin: 'auto' }}>
          {night ? <path d="M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /> : <path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z" />}
        </svg>
      </button>
      <div className="caption" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '10px 14px' }}>
        <span className="title" style={{ fontSize: 18 }}>{hello}, {name}</span>
        <span style={{ fontSize: 11, whiteSpace: 'nowrap', opacity: .9 }}>{done}/{habits.length} {night ? 'forged' : 'in bloom'}</span>
      </div>
    </div>
  )
}
