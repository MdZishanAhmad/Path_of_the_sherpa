import { useEffect } from 'react'
import { useSite } from '../SiteContext.jsx'

// Sets the browser tab title and meta description (title/description come from the admin).
export default function Seo({ title, description, image, home = false }) {
  const { site } = useSite()
  useEffect(() => {
    const suffix = site.seo.titleSuffix || site.name
    document.title = home ? `${suffix} | ${title || site.seo.defaultTitle}` : title ? `${title} | ${suffix}` : `${suffix} | ${site.seo.defaultTitle}`
    const set = (sel, attr, val, make) => {
      let m = document.querySelector(sel)
      if (!m) { m = document.createElement('meta'); make(m); document.head.appendChild(m) }
      m.setAttribute(attr, val)
    }
    const desc = description || site.seo.defaultDescription
    set('meta[name="description"]', 'content', desc, (m) => { m.name = 'description' })
    set('meta[property="og:title"]', 'content', document.title, (m) => m.setAttribute('property', 'og:title'))
    set('meta[property="og:description"]', 'content', desc, (m) => m.setAttribute('property', 'og:description'))
    const img = image || site.seo.ogImage
    if (img) set('meta[property="og:image"]', 'content', img, (m) => m.setAttribute('property', 'og:image'))
  }, [title, description, image, home, site])
  return null
}
