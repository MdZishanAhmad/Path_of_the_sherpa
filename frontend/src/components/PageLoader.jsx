import { Link } from 'react-router-dom'

export function PageLoader() { return <div className="page-loader" aria-busy="true"><div className="boot-spin" /></div> }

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
