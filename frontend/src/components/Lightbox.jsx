import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react'

// Photo grid with a full-screen viewer. items: [{ img, caption }]
export default function Lightbox({ items, className = 'masonry' }) {
  const [open, setOpen] = useState(null)
  const step = useCallback((d) => setOpen((i) => (i === null ? null : (i + d + items.length) % items.length)), [items.length])
  useEffect(() => {
    if (open === null) return undefined
    const key = (e) => { if (e.key === 'Escape') setOpen(null); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }
    window.addEventListener('keydown', key); document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = '' }
  }, [open, step])
  return (
    <>
      <div className={className}>
        {items.map((g, i) => <button type="button" key={`${g.img}-${i}`} className="g-item" onClick={() => setOpen(i)} aria-label={`Open photo${g.caption ? `: ${g.caption}` : ''}`}><img src={g.img} alt={g.caption || ''} loading="lazy" />{g.caption && <span><ZoomIn size={16} /> {g.caption}</span>}</button>)}
      </div>
      {open !== null && items[open] && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setOpen(null)}>
          <button type="button" className="lb-close" aria-label="Close" onClick={() => setOpen(null)}><X size={22} /></button>
          <button type="button" className="lb-nav prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); step(-1) }}><ChevronLeft size={26} /></button>
          <figure onClick={(e) => e.stopPropagation()}><img src={items[open].img} alt={items[open].caption || ''} /><figcaption>{items[open].caption} <small>{open + 1} / {items.length}</small></figcaption></figure>
          <button type="button" className="lb-nav next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); step(1) }}><ChevronRight size={26} /></button>
        </div>
      )}
    </>
  )
}
