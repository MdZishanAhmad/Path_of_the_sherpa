export default function ElevationChart({ itinerary }) {
  const pts = itinerary.map((d) => ({ day: d.day, m: parseInt(String(d.alt).replace(/[^\d]/g, ''), 10) })).filter((p) => p.m)
  if (pts.length < 2) return null
  const W = 720, H = 260, L = 70, R = 16, T = 18, B = 32
  let min = Math.floor(Math.min(...pts.map((p) => p.m)) / 500) * 500
  let max = Math.ceil(Math.max(...pts.map((p) => p.m)) / 500) * 500
  if (max === min) max = min + 500
  const x = (i) => L + (i / (pts.length - 1)) * (W - L - R)
  const y = (m) => T + (1 - (m - min) / (max - min)) * (H - T - B)
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.m).toFixed(1)}`).join(' ')
  const area = `${line} L${x(pts.length - 1)} ${H - B} L${x(0)} ${H - B} Z`
  const top = pts.reduce((a, p, i) => (p.m > a.m ? { ...p, i } : a), { m: 0 })
  return (
    <div className="elev">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Altitude profile by day">
        <defs><linearGradient id="eg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1598df" stopOpacity=".4" /><stop offset="1" stopColor="#1598df" stopOpacity="0" /></linearGradient></defs>
        {[min, (min + max) / 2, max].map((t) => <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#dfe6ec" strokeDasharray="3 4" /><text x={L - 8} y={y(t) + 4} textAnchor="end">{Math.round(t).toLocaleString('en-US')} m</text></g>)}
        <path d={area} fill="url(#eg)" /><path d={line} fill="none" stroke="#1598df" strokeWidth="2.5" strokeLinejoin="round" />
        {pts.map((p, i) => <g key={`${p.day}-${i}`}><circle cx={x(i)} cy={y(p.m)} r="3.5" fill="#fff" stroke="#1598df" strokeWidth="2"><title>Day {p.day}: {p.m.toLocaleString('en-US')} m</title></circle>{(i === 0 || i === pts.length - 1 || pts.length <= 12 || i % 2 === 0) && <text x={x(i)} y={H - 10} textAnchor="middle">D{p.day}</text>}</g>)}
        <g><rect x={Math.min(Math.max(x(top.i) - 44, L), W - R - 88)} y={Math.max(y(top.m) - 30, 2)} width="88" height="22" rx="11" fill="#07182b" /><text x={Math.min(Math.max(x(top.i), L + 44), W - R - 44)} y={Math.max(y(top.m) - 15, 17)} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Highest {top.m.toLocaleString('en-US')} m</text></g>
      </svg>
    </div>
  )
}
