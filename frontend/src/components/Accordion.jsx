import { useState } from 'react'
import { Plus } from 'lucide-react'

// items: [{ key, head, meta, body, html }] — `html` renders rich text from the admin editor.
export default function Accordion({ items, multiple = false, controls = false, defaultOpen = [] }) {
  const [open, setOpen] = useState(new Set(defaultOpen))
  const toggle = (k) => setOpen((s) => { const n = new Set(multiple ? s : []); if (s.has(k)) n.delete(k); else n.add(k); return n })
  const allOpen = open.size === items.length
  return (
    <div className="acc">
      {controls && <button type="button" className="acc-all" onClick={() => setOpen(allOpen ? new Set() : new Set(items.map((i) => i.key)))}>{allOpen ? 'Collapse all' : 'Expand all'}</button>}
      {items.map((it) => {
        const isOpen = open.has(it.key)
        return (
          <div key={it.key} className={`acc-item ${isOpen ? 'open' : ''}`}>
            <button type="button" className="acc-head" aria-expanded={isOpen} onClick={() => toggle(it.key)}>
              {it.meta && <span className="acc-meta">{it.meta}</span>}
              <span className="acc-title">{it.head}</span>
              <span className="acc-icon"><Plus size={16} /></span>
            </button>
            <div className="acc-body" role="region"><div><div className="acc-inner">{it.html ? <div className="rich" dangerouslySetInnerHTML={{ __html: it.html }} /> : it.body}</div></div></div>
          </div>
        )
      })}
    </div>
  )
}
