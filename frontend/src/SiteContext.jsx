import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { API, assetUrl, get } from './api.js'

const Ctx = createContext(null)
export const useSite = () => useContext(Ctx)

const readCachedLogo = () => {
  try { return localStorage.getItem('pos_boot_logo') || '' } catch { return '' }
}

const RETRY_DELAYS = [600, 1200, 2000, 3000]

export function SiteProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: null, data: null })
  const timer = useRef(null)
  const alive = useRef(true)

  const load = useCallback((attempt = 0) => {
    clearTimeout(timer.current)
    setState((s) => ({ ...s, loading: true, error: null }))
    get('/bootstrap', { fresh: true }).then((data) => {
      if (!alive.current) return
      try {
        const logoUrl = data?.site?.logo?.lightImage || data?.site?.logo?.image || ''
        if (logoUrl) localStorage.setItem('pos_boot_logo', logoUrl)
        else localStorage.removeItem('pos_boot_logo')
      } catch { /* ignore */ }
      setState({ loading: false, error: null, data })
    }).catch((error) => {
      if (!alive.current) return
      if (attempt < RETRY_DELAYS.length) {
        timer.current = setTimeout(() => load(attempt + 1), RETRY_DELAYS[attempt])
        return
      }
      setState({ loading: false, error, data: null })
    })
  }, [])

  useEffect(() => {
    alive.current = true
    load(0)
    return () => { alive.current = false; clearTimeout(timer.current) }
  }, [load])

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

  if (state.loading && !state.data) {
    const cachedLogo = assetUrl(readCachedLogo())
    return (
      <div className="boot" aria-busy="true" aria-label="Loading">
        <div className="boot-loader-wrap">
          <div className="brand-loader is-dark">
            <span className="loader-ring" aria-hidden="true" />
            <span className="loader-mark">
              {cachedLogo ? (
                <img src={cachedLogo} alt="Path of the Sherpa" className="loader-logo" />
              ) : (
                <svg width="46" height="36" viewBox="0 0 38 30" fill="none" aria-hidden="true">
                  <path d="M1 28 14 5l7 12 5-8 11 19z" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
                  <path d="M11 11l3-5 3 5" stroke="#e8a33d" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
          </div>
          <span className="boot-label">Loading…</span>
        </div>
      </div>
    )
  }
  if (state.error && !state.data) {
    return (
      <div className="boot"><div className="boot-box">
        <h1>We can’t reach the server</h1>
        <p>The website content could not be loaded from <code>{API}</code>. Make sure the backend server is running (<code>npm run dev</code> in <code>backend</code>) and try again.</p>
        {state.error?.message && <p style={{ fontSize: 13, opacity: 0.72 }}>{state.error.message}</p>}
        <button className="btn btn-gold" onClick={() => load(0)}>Try again</button>
      </div></div>
    )
  }
  return <Ctx.Provider value={state.data}>{children}</Ctx.Provider>
}
