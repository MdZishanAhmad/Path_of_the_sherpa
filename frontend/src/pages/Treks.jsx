import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import Seo from '../components/Seo.jsx'
import PageHero from '../components/PageHero.jsx'
import Reveal from '../components/Reveal.jsx'
import TrekCard from '../components/TrekCard.jsx'
import CtaBand from '../components/CtaBand.jsx'
import Async from '../components/PageLoader.jsx'
import { useApi } from '../hooks.js'
import { useSite } from '../SiteContext.jsx'
import { diffClass, money } from '../utils.js'

const durations = [['', 'Any duration'], ['short', 'Up to 10 days'], ['mid', '11 – 15 days'], ['long', '16+ days']]
const sorts = [['popular', 'Most popular'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['days-asc', 'Shortest first'], ['alt-desc', 'Highest altitude']]

function Explorer({ treks, regions, activities }) {
  const { lists } = useSite()
  const [sp, setSp] = useSearchParams()
  const q = sp.get('q') || '', region = sp.get('region') || '', activity = sp.get('activity') || '', diff = sp.get('diff') || '', dur = sp.get('dur') || '', sort = sp.get('sort') || 'popular'
  const set = (k, v) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); setSp(n, { replace: true }) }
  const list = useMemo(() => {
    const l = treks.filter((t) => (!region || t.region === region) && (!activity || t.activity === activity) && (!diff || t.diff === diff)
      && (!dur || (dur === 'short' ? t.daysNum <= 10 : dur === 'mid' ? t.daysNum > 10 && t.daysNum <= 15 : t.daysNum > 15))
      && (!q || `${t.name} ${t.region} ${t.tagline}`.toLowerCase().includes(q.toLowerCase())))
    const s = { 'price-asc': (a, b) => a.price - b.price, 'price-desc': (a, b) => b.price - a.price, 'days-asc': (a, b) => a.daysNum - b.daysNum, 'alt-desc': (a, b) => b.maxAltM - a.maxAltM }[sort]
    return s ? [...l].sort(s) : l
  }, [treks, q, region, activity, diff, dur, sort])
  const active = q || region || activity || diff || dur
  return (
    <>
      <div className="filters">
        <label className="search"><Search size={16} /><span className="sr">Search treks</span><input type="search" placeholder="Search treks…" value={q} onChange={(e) => set('q', e.target.value)} /></label>
        <div className="chips" role="group" aria-label="Region">{['', ...regions.map((r) => r.name)].map((r) => <button key={r || 'all'} type="button" className={region === r ? 'on' : ''} onClick={() => set('region', r)}>{r || 'All regions'}</button>)}</div>
        <div className="selects">
          {activities.length > 1 && <label><span className="sr">Activity</span><select value={activity} onChange={(e) => set('activity', e.target.value)}><option value="">Any activity</option>{activities.map((a) => <option key={a.slug}>{a.name}</option>)}</select></label>}
          <label><SlidersHorizontal size={15} /><span className="sr">Difficulty</span><select value={diff} onChange={(e) => set('diff', e.target.value)}><option value="">Any difficulty</option>{lists.difficulties.map((d) => <option key={d}>{d}</option>)}</select></label>
          <label><span className="sr">Duration</span><select value={dur} onChange={(e) => set('dur', e.target.value)}>{durations.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label><span className="sr">Sort</span><select value={sort} onChange={(e) => set('sort', e.target.value)}>{sorts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        </div>
      </div>
      <div className="result-bar"><p><b>{list.length}</b> {list.length === 1 ? 'trek' : 'treks'} found</p>{active && <button type="button" className="clear" onClick={() => setSp({}, { replace: true })}><X size={14} /> Clear filters</button>}</div>
      {list.length ? <div className="trek-grid">{list.map((t, i) => <Reveal key={t.slug} delay={(i % 3) * 80}><TrekCard t={t} badge={t.featured ? 'Most loved' : undefined} /></Reveal>)}</div>
        : <div className="empty"><h3>No treks match those filters</h3><p>Try widening your search — or tell us what you have in mind and we’ll suggest a route.</p><div className="row"><button className="btn btn-dark" onClick={() => setSp({}, { replace: true })}>Reset filters</button><Link to="/book" className="btn btn-blue">Plan a custom trek</Link></div></div>}
    </>
  )
}

export default function Treks() {
  const page = useApi('/page/treks'), treks = useApi('/treks'), regions = useApi('/regions'), acts = useApi('/activities')
  const state = { loading: page.loading || treks.loading || regions.loading || acts.loading, error: page.error || treks.error || regions.error || acts.error, data: page.data && treks.data && regions.data && acts.data ? { page: page.data, treks: treks.data, regions: regions.data, acts: acts.data } : null }
  return (
    <Async state={state}>{({ page, treks, regions, acts }) => (
      <>
        <Seo title={page.seoTitle || page.title} description={page.seoDescription} />
        <PageHero crumbs={[['/', 'Home'], [null, page.title]]} title={page.heroTitle} sub={page.heroSub} image={page.heroImage} />
        <section className="section"><div className="container"><Explorer treks={treks} regions={regions} activities={acts} /></div></section>
        <section className="section tint">
          <div className="container">
            <Reveal className="sec-head"><div><p className="eyebrow">{page.data.compare.eyebrow}</p><h2>{page.data.compare.title}</h2><p className="sec-sub">{page.data.compare.text}</p></div></Reveal>
            <div className="table-wrap">
              <table className="compare">
                <thead><tr><th>Trek</th><th>Duration</th><th>Max altitude</th><th>Difficulty</th><th>Best season</th><th>From</th></tr></thead>
                <tbody>{treks.map((t) => <tr key={t.slug}><td><Link to={`/treks/${t.slug}`}>{t.name}</Link></td><td>{t.days}</td><td>{t.alt}</td><td><span className={`chip diff static ${diffClass(t.diff)}`}>{t.diff}</span></td><td>{t.season}</td><td><b>{money(t.price)}</b></td></tr>)}</tbody>
              </table>
            </div>
          </div>
        </section>
        <CtaBand title={page.data.cta.title} sub={page.data.cta.sub} />
      </>
    )}</Async>
  )
}
