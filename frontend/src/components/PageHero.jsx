import { Link } from 'react-router-dom'
import { useSite } from '../SiteContext.jsx'
import { assetUrl } from '../api.js'

export default function PageHero({ crumbs = [], title, sub, children, image, tall = false, className = '' }) {
  const { site } = useSite()
  const bg = image || site.images.hero
  return (
    <section className={`page-hero ${tall ? 'tall' : ''} ${className}`}>
      <div className="page-hero-bg" style={{ backgroundImage: `url("${assetUrl(bg)}")` }} />
      <div className="page-hero-shade" />
      <div className="container page-hero-in">
        {crumbs.length > 0 && (
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map(([to, l], i) => <span key={`${l}-${i}`}>{to ? <Link to={to}>{l}</Link> : <span aria-current="page">{l}</span>}{i < crumbs.length - 1 && <i>/</i>}</span>)}
          </nav>
        )}
        <h1>{title}</h1>
        {sub && <p className="page-hero-sub">{sub}</p>}
        {children}
      </div>
    </section>
  )
}
