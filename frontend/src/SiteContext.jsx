import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { assetUrl, get } from './api.js'

const Ctx = createContext(null)
export const useSite = () => useContext(Ctx)

export function SiteProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: null, data: null })
  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: null }))
    get('/bootstrap', { fresh: true }).then((data) => setState({ loading: false, error: null, data })).catch((error) => setState({ loading: false, error, data: null }))
  }, [])
  useEffect(() => { load() }, [load])

  // Favicon + theme come from Admin → Site settings.
  useEffect(() => {
    const fav = state.data?.site?.favicon
    if (!fav) return
    let l = document.querySelector('link[rel="icon"]')
    if (!l) { l = document.createElement('link'); l.rel = 'icon'; document.head.appendChild(l) }
    const fallback = l.href
    const image = new Image()
    image.onload = () => { l.href = image.naturalWidth === image.naturalHeight ? image.src : fallback }
    image.onerror = () => { l.href = fallback }
    image.src = assetUrl(fav)
    return () => { image.onload = null; image.onerror = null }
  }, [state.data])

  if (state.loading && !state.data) return <div className="boot"><div className="boot-spin" aria-label="Loading" /></div>
  if (state.error && !state.data) {
    return (
      <div className="boot"><div className="boot-box">
        <h1>We can’t reach the server</h1>
        <p>The website content could not be loaded. If you are the site owner, check that the backend is running and that <code>VITE_API_URL</code> points to it.</p>
        <button className="btn btn-dark" onClick={load}>Try again</button>
      </div></div>
    )
  }
  return <Ctx.Provider value={state.data}>{children}</Ctx.Provider>
}
