import { useEffect, useState } from 'react'
import { assetUrl } from '../api.js'

const DEFAULT_SLIDES = [
  '/images/everest-base-camp.jpg',
  '/images/annapurna-circuit.jpg',
]

// Cross-fading hero background slider driven by the backend's `hero.slides` list (falls back to `hero.image`).
export default function HeroSlider({ image, slides }) {
  const configured = Array.isArray(slides) ? slides.map((s) => s?.image).filter(Boolean) : []
  const items = configured.length > 0
    ? configured
    : [image, ...DEFAULT_SLIDES].filter((v, i, a) => Boolean(v) && a.indexOf(v) === i)

  const [index, setIndex] = useState(0)
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    setIndex(0)
  }, [items.length])

  useEffect(() => {
    if (items.length < 2 || reduce) return undefined
    const id = setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % items.length)
    }, 5500)
    return () => clearInterval(id)
  }, [items.length, reduce])

  return (
    <>
      {items.map((src, i) => (
        <div
          key={`${src}-${i}`}
          className={`hero-bg is-slide ${i === index ? 'is-active' : ''}`}
          style={{ backgroundImage: `url("${assetUrl(src)}")` }}
          aria-hidden="true"
        />
      ))}
      {items.length > 1 && (
        <div className="hero-dots" role="tablist" aria-label="Hero slides">
          {items.map((src, i) => (
            <button
              key={`${src}-dot-${i}`}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show slide ${i + 1}`}
              className={`hero-dot ${i === index ? 'on' : ''}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}
    </>
  )
}
