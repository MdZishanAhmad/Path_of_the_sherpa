const colors = ['#2a6fdb', '#f4f1e8', '#d83a34', '#2f9e57', '#f2c230']
export default function PrayerFlags({ count = 60, className = '' }) {
  return <div className={`flags ${className}`} aria-hidden="true">{Array.from({ length: count }, (_, i) => <i key={i} style={{ '--c': colors[i % 5], '--d': `${(i % 7) * 0.4}s` }} />)}</div>
}
