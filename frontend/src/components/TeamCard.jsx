import { Award, Languages } from 'lucide-react'

const hues = [205, 190, 215, 170, 230, 200]
export default function TeamCard({ m, index = 0, compact = false }) {
  const initials = m.name.split(' ').slice(0, 2).map((w) => w[0]).join('')
  return (
    <article className="team-card">
      <div className="team-photo" style={{ '--h': hues[index % hues.length] }}>
        {m.photo ? <img src={m.photo} alt={m.name} loading="lazy" /> : (<><svg viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120 50 40l30 40 35-60 45 70 40-30v60z" /></svg><span>{initials}</span></>)}
      </div>
      <div className="team-body">
        <h3>{m.name}</h3><p className="team-role">{m.role}</p>
        {!compact && m.bio && <p className="team-bio">{m.bio}</p>}
        <ul className="team-meta">
          {(m.exp || m.specialty) && <li><Award size={14} /> {[m.exp, m.specialty].filter(Boolean).join(' · ')}</li>}
          {m.languages?.length > 0 && <li><Languages size={14} /> {m.languages.join(', ')}</li>}
        </ul>
      </div>
    </article>
  )
}
