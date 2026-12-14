import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'

// Responsive, swipeable scroll-snap carousel with optional auto-advance. Shows 1 card on phones, 2 on tablets, 3 on desktop.
export default function Carousel({ children, label, autoplay = 5500, per = 3 }) {
  const track = useRef(null)
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [edge, setEdge] = useState({ start: true, end: false })
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  const measure = useCallback(() => {
    const el = track.current
    if (!el) return
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }, [])
  const step = useCallback((dir) => {
    const el = track.current
    if (!el || !el.firstElementChild) return
    const w = el.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0)
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8
    if (dir > 0 && atEnd) el.scrollTo({ left: 0, behavior: 'smooth' })
    else if (dir < 0 && el.scrollLeft < 8) el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' })
    else el.scrollBy({ left: dir * w, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    if (!autoplay || paused || hover || reduce) return undefined
    const id = setInterval(() => { if (!document.hidden) step(1) }, autoplay)
    return () => clearInterval(id)
  }, [autoplay, paused, hover, reduce, step])
  useEffect(() => { measure(); window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure) }, [measure, children])

  const manual = (dir) => { step(dir); setPaused(true) }
  return (
    <div className="carousel" style={{ '--per': per }} role="region" aria-roledescription="carousel" aria-label={label}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)} onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(false)} onTouchStart={() => setPaused(true)}>
      <div className="carousel-bar">
        {autoplay > 0 && !reduce && <button type="button" className="car-btn" onClick={() => setPaused(!paused)} aria-label={paused ? 'Start auto-scroll' : 'Pause auto-scroll'}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>}
        <button type="button" className="car-btn" onClick={() => manual(-1)} aria-label="Previous" disabled={edge.start && false}><ChevronLeft size={18} /></button>
        <button type="button" className="car-btn" onClick={() => manual(1)} aria-label="Next"><ChevronRight size={18} /></button>
      </div>
      <div className="carousel-track" ref={track} onScroll={measure} tabIndex={0}>
        {(Array.isArray(children) ? children : [children]).map((c, i) => <div className="carousel-item" key={i}>{c}</div>)}
      </div>
    </div>
  )
}
