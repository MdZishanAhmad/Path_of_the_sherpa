import { useEffect, useRef, useState } from 'react'

// Sticky section menu (scrollable on phones); highlights the section being read.
export default function SubNav({ sections }) {
  const [active, setActive] = useState(sections[0]?.[0])
  const bar = useRef(null)
  useEffect(() => {
    const els = sections.map(([id]) => document.getElementById(id)).filter(Boolean)
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-30% 0px -60% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [sections])
  useEffect(() => {
    const container = bar.current
    const link = container?.querySelector('a.on')
    if (!container || !link) return
    const linkRect = link.getBoundingClientRect()
    const containerRect = container.getBoundingClientRect()
    const left = container.scrollLeft + linkRect.left - containerRect.left - (container.clientWidth - linkRect.width) / 2
    container.scrollTo({ left, behavior: 'smooth' })
  }, [active])
  const go = (e, id) => {
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    setActive(id)
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return <div className="subnav"><div className="container" ref={bar}>{sections.map(([id, l]) => <a key={id} href={`#${id}`} className={active === id ? 'on' : ''} onClick={(e) => go(e, id)}>{l}</a>)}</div></div>
}
