import { Link } from 'react-router-dom'
import { assetUrl } from '../api.js'
import { useSite } from '../SiteContext.jsx'

export function MountainMark({ size = 44 }) {
  return (
    <svg width={size} height={Math.round(size * 0.79)} viewBox="0 0 38 30" fill="none" aria-hidden="true">
      <path d="M1 28 14 5l7 12 5-8 11 19z" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M11 11l3-5 3 5" stroke="#e8a33d" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function PageLoader() {
  const ctx = useSite()
  const logo = ctx?.site?.logo
  const img = assetUrl(logo?.image || logo?.lightImage)
  return (
    <div className="page-loader" aria-busy="true" aria-label="Loading">
      <div className="brand-loader is-light">
        <span className="loader-ring" aria-hidden="true" />
        <span className="loader-mark">
          {img ? <img src={img} alt={ctx?.site?.name || 'Loading'} className="loader-logo" /> : <MountainMark size={42} />}
        </span>
      </div>
    </div>
  )
}

export function PageError({ error }) {
  return (
    <section className="section"><div className="container narrow center">
      <h1 className="h2">{error?.status === 404 ? 'Page not found' : 'Something went wrong'}</h1>
      <p className="muted">{error?.status === 404 ? 'We couldn’t find what you were looking for.' : error?.message}</p>
      <div className="row" style={{ justifyContent: 'center', marginTop: 20 }}><Link to="/" className="btn btn-dark">Back to home</Link><Link to="/treks" className="btn btn-outline">Browse treks</Link></div>
    </div></section>
  )
}

// Shows a spinner / error until `state.data` exists, then calls children(data).
export default function Async({ state, children }) {
  if (state.loading) return <PageLoader />
  if (state.error) return <PageError error={state.error} />
  return children(state.data)
}
