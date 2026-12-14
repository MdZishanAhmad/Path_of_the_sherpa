import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, MessageCircle } from 'lucide-react'
import Seo from '../components/Seo.jsx'
import PageHero from '../components/PageHero.jsx'
import CtaBand from '../components/CtaBand.jsx'
import Lightbox from '../components/Lightbox.jsx'
import Accordion from '../components/Accordion.jsx'
import Async from '../components/PageLoader.jsx'
import { useApi } from '../hooks.js'

const both = (a, b) => ({ loading: a.loading || b.loading, error: a.error || b.error, data: a.data && b.data ? [a.data, b.data] : null })

export function Gallery() {
  const s = both(useApi('/page/gallery'), useApi('/gallery'))
  const [f, setF] = useState('All')
  return <Async state={s}>{([page, items]) => {
    const tags = [...new Set(items.map((i) => i.tag).filter(Boolean))]
    const shown = items.filter((g) => f === 'All' || g.tag === f)
    return (
      <>
        <Seo title={page.seoTitle || page.title} description={page.seoDescription} />
        <PageHero crumbs={[['/', 'Home'], [null, page.title]]} title={page.heroTitle} sub={page.heroSub} image={page.heroImage} />
        <section className="section"><div className="container">
          <div className="chips center-chips" role="group" aria-label="Filter gallery">{['All', ...tags].map((t) => <button key={t} type="button" className={t === f ? 'on' : ''} onClick={() => setF(t)}>{t}</button>)}</div>
          {shown.length ? <Lightbox items={shown} /> : <p className="muted center">No photos in this category yet.</p>}
        </div></section>
        <CtaBand title={page.data.cta.title} sub={page.data.cta.sub} />
      </>
    )
  }}</Async>
}

export function Faq() {
  const s = both(useApi('/page/faq'), useApi('/faqs'))
  const [g, setG] = useState(null)
  return <Async state={s}>{([page, groups]) => {
    const cur = groups.find((x) => x.name === g) || groups[0]
    const help = page.data.help
    return (
      <>
        <Seo title={page.seoTitle || page.title} description={page.seoDescription} />
        <PageHero crumbs={[['/', 'Home'], ['/about', 'About'], [null, page.title]]} title={page.heroTitle} sub={page.heroSub} image={page.heroImage} />
        <section className="section"><div className="container">
          {cur ? (
            <div className="faq-page">
              <nav className="faq-tabs" aria-label="FAQ topics">{groups.map((x) => <button key={x.id} type="button" className={x.name === cur.name ? 'on' : ''} onClick={() => setG(x.name)}>{x.name}</button>)}</nav>
              <div>
                <h2 className="h2 small">{cur.name}</h2>
                <Accordion key={cur.name} items={cur.items.map((it) => ({ key: it.id, head: it.q, html: it.a }))} defaultOpen={[cur.items[0]?.id]} />
                <div className="help-card wide"><span><MessageCircle size={18} /></span><div><b>{help.title}</b><small>{help.text}</small></div><Link to="/contact" aria-label="Contact us"><ArrowUpRight size={17} /></Link></div>
              </div>
            </div>
          ) : <p className="muted center">No questions yet.</p>}
        </div></section>
        <CtaBand title={page.data.cta.title} sub={page.data.cta.sub} />
      </>
    )
  }}</Async>
}
