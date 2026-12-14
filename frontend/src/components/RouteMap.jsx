import { Flag, MapPin } from 'lucide-react'

// Route infographic drawn from the itinerary (used when no map image has been uploaded).
export default function RouteMap({ itinerary, name }) {
  const n = itinerary.length
  if (n < 2) return null
  const W = 900, H = 330
  const alt = (d) => parseInt(String(d.alt).replace(/[^\d]/g, ''), 10) || 0
  const alts = itinerary.map(alt)
  const hi = alts.reduce((a, v, i) => (v > alts[a] ? i : a), 0)
  const pts = itinerary.map((d, i) => [50 + (i / (n - 1)) * (W - 100), 200 + Math.sin(i * 0.95) * 55 - (n > 1 ? (alts[i] - Math.min(...alts)) / Math.max(1, Math.max(...alts) - Math.min(...alts)) * 40 : 0)])
  const path = pts.reduce((acc, p, i) => {
    if (!i) return `M${p[0]} ${p[1]}`
    const q = pts[i - 1]; const cx = (q[0] + p[0]) / 2
    return `${acc} C${cx} ${q[1]}, ${cx} ${p[1]}, ${p[0]} ${p[1]}`
  }, '')
  const key = new Set([0, hi, n - 1])
  return (
    <div className="routemap">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Route map of ${name}`}>
        <defs><linearGradient id="rm-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e8f3fb" /><stop offset="1" stopColor="#f6f1e7" /></linearGradient></defs>
        <rect width={W} height={H} rx="18" fill="url(#rm-sky)" />
        <path d="M0 250l90-90 70 60 100-120 110 130 80-70 120 100 90-80 110 90 130-110v240H0z" fill="#cfdde8" opacity=".6" />
        <path d="M0 290l120-70 90 50 120-80 130 90 100-60 140 80 110-60 90 40v90H0z" fill="#b8cbda" opacity=".7" />
        <path d={path} fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
        <path d={path} fill="none" stroke="#e8a33d" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 11" />
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={key.has(i) ? 13 : 10} fill={i === hi ? '#d83a34' : key.has(i) ? '#07182b' : '#1598df'} stroke="#fff" strokeWidth="3" />
            <text x={p[0]} y={p[1] + 4} textAnchor="middle" fill="#fff" fontSize={key.has(i) ? 11 : 10} fontWeight="700">{itinerary[i].day}</text>
            {key.has(i) && <text x={p[0]} y={p[1] + (i % 2 ? 36 : -22)} textAnchor="middle" fill="#07182b" fontSize="12" fontWeight="700">{i === 0 ? 'Start' : i === n - 1 ? 'Finish' : 'Highest point'}{alts[i] ? ` · ${alts[i].toLocaleString('en-US')} m` : ''}</text>}
          </g>
        ))}
      </svg>
      <ul className="routemap-legend"><li><MapPin size={14} /> Numbers are trek days</li><li><Flag size={14} /> Illustration — not to scale</li></ul>
    </div>
  )
}
