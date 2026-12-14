import { Link, useLocation } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Seo from '../components/Seo.jsx'
import PageHero from '../components/PageHero.jsx'
import Rich from '../components/Rich.jsx'
import Async from '../components/PageLoader.jsx'
import { useApi } from '../hooks.js'

// Privacy, terms and any page created under Admin → Pages (shown at /your-page-address). Unknown addresses show a friendly 404.
export default function CustomPage() {
  const { pathname } = useLocation()
  const slug = pathname.split('/').filter(Boolean)[0] || ''
  const state = useApi(slug && pathname.split('/').filter(Boolean).length === 1 ? `/page/${slug}` : '/page/__none__')
  if (state.error?.status === 404 || (!state.loading && state.data && !['legal', 'default'].includes(state.data.template))) {
    return (
      <PageHero title="Lost on the trail?" sub="We couldn’t find that page — but we can help you find your way back.">
        <div className="hero-actions"><Link to="/" className="btn btn-gold">Back to home <ArrowRight size={14} /></Link><Link to="/treks" className="btn btn-glass">Browse treks</Link></div>
      </PageHero>
    )
  }
  return <Async state={state}>{(page) => (
    <>
      <Seo title={page.seoTitle || page.title} description={page.seoDescription} />
      <PageHero crumbs={[['/', 'Home'], [null, page.title]]} title={page.heroTitle || page.title} sub={page.heroSub} image={page.heroImage} />
      <section className="section"><div className="container narrow legal"><Rich html={page.content} className="legal-body" />{page.data.note && <p className="muted small">{page.data.note}</p>}</div></section>
    </>
  )}</Async>
}
