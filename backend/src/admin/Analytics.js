'use client'
import { useMemo, useState } from 'react'

const fmt = (n) => Number(n || 0).toLocaleString('en-US')
const pct = (a, b) => (b ? Math.round(((a - b) / b) * 100) : a ? 100 : 0)

function Delta({ now, before }) {
  const d = pct(now, before)
  return <small className={`delta ${d >= 0 ? 'up' : 'down'}`}>{d >= 0 ? '▲' : '▼'} {Math.abs(d)}% vs previous</small>
}

// Simple SVG bar/area chart. series: [{ label, color, values }]
function Chart({ days, series, height = 190 }) {
  const W = 760, H = height, L = 34, B = 24, T = 10
  const max = Math.max(1, ...series.flatMap((s) => s.values))
  const nice = Math.max(1, Math.ceil(max / 4) * 4)
  const step = (W - L) / Math.max(1, days.length)
  const y = (v) => T + (1 - v / nice) * (H - T - B)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Chart">
      {[0, 0.25, 0.5, 0.75, 1].map((t) => <g key={t}><line x1={L} x2={W} y1={y(nice * t)} y2={y(nice * t)} stroke="#e7edf2" /><text x={L - 6} y={y(nice * t) + 4} textAnchor="end">{Math.round(nice * t)}</text></g>)}
      {series.map((s, si) => {
        const pts = s.values.map((v, i) => [L + step * i + step / 2, y(v)])
        const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
        return <g key={s.label}>{si === 0 && <path d={`${line} L${pts.at(-1)?.[0] ?? L} ${H - B} L${pts[0]?.[0] ?? L} ${H - B} Z`} fill={s.color} opacity=".12" />}<path d={line} fill="none" stroke={s.color} strokeWidth="2.2" strokeLinejoin="round" /></g>
      })}
      {days.map((d, i) => (i % Math.ceil(days.length / 8) === 0 ? <text key={d} x={L + step * i + step / 2} y={H - 6} textAnchor="middle">{d.slice(5)}</text> : null))}
    </svg>
  )
}

function Bars({ rows, empty = 'No data yet.' }) {
  const max = Math.max(1, ...rows.map((r) => r[1]))
  if (!rows.length) return <p className="muted">{empty}</p>
  return <div className="hbars">{rows.map(([label, n]) => <div key={label}><span title={label}>{label}</span><i><em style={{ width: `${(n / max) * 100}%` }} /></i><b>{fmt(n)}</b></div>)}</div>
}

export default function Analytics({ data }) {
  const [range, setRange] = useState(30)
  const r = useMemo(() => {
    const days = data.days.slice(-range)
    const prev = data.days.slice(-range * 2, -range)
    const sum = (list, k) => list.reduce((a, d) => a + data.daily[d]?.[k] || 0, 0)
    const top = (key) => { const m = {}; for (const v of data.views) if (new Date(v.t) >= new Date(days[0])) m[v[key]] = (m[v[key]] || 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 8) }
    const inRange = data.views.filter((v) => v.t >= days[0])
    const devices = {}; for (const v of inRange) devices[v.d] = (devices[v.d] || 0) + 1
    return {
      days, views: days.map((d) => data.daily[d]?.views || 0), visitors: days.map((d) => data.daily[d]?.visitors || 0), enq: days.map((d) => data.enq[d] || 0),
      tv: sum(days, 'views'), pv: sum(prev, 'views'), tu: sum(days, 'visitors'), pu: sum(prev, 'visitors'),
      pages: top('p'), refs: top('r').map(([k, n]) => [k || 'Direct / none', n]), devices: Object.entries(devices).sort((a, b) => b[1] - a[1]),
    }
  }, [data, range])
  const today = data.daily[data.days.at(-1)] || { views: 0, visitors: 0 }

  return (
    <section className="card pad-card">
      <div className="card-head"><h3>Website analytics</h3>
        <div className="seg">{[7, 30, 90].map((n) => <button key={n} type="button" className={range === n ? 'on' : ''} onClick={() => setRange(n)}>{n} days</button>)}</div>
      </div>
      {!data.hasData && <p className="muted note-box">No visits recorded yet. Visits are counted automatically once your React website is connected to this backend and someone opens it.</p>}
      <div className="kpis">
        <div><span>Visitors</span><b>{fmt(r.tu)}</b><Delta now={r.tu} before={r.pu} /></div>
        <div><span>Page views</span><b>{fmt(r.tv)}</b><Delta now={r.tv} before={r.pv} /></div>
        <div><span>Pages / visit</span><b>{r.tu ? (r.tv / r.tu).toFixed(1) : '0.0'}</b><small>average</small></div>
        <div><span>Today</span><b>{fmt(today.visitors)}</b><small>{fmt(today.views)} page views</small></div>
      </div>
      <div className="legend"><i style={{ background: '#1598df' }} /> Page views <i style={{ background: '#e8a33d' }} /> Visitors <i style={{ background: '#1f8a52' }} /> Enquiries</div>
      <Chart days={r.days} series={[{ label: 'Page views', color: '#1598df', values: r.views }, { label: 'Visitors', color: '#e8a33d', values: r.visitors }, { label: 'Enquiries', color: '#1f8a52', values: r.enq }]} />
      <div className="triple">
        <div><h4>Top pages</h4><Bars rows={r.pages} /></div>
        <div><h4>Where visitors come from</h4><Bars rows={r.refs} /></div>
        <div><h4>Devices</h4><Bars rows={r.devices} /></div>
      </div>
    </section>
  )
}

export function Breakdown({ title, rows, empty }) {
  return <section className="card pad-card"><div className="card-head"><h3>{title}</h3></div><Bars rows={rows} empty={empty} /></section>
}
