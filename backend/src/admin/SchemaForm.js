'use client'
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, ImagePlus, Plus, Trash2, X } from 'lucide-react'
import { api, getIn, setIn } from './client'
import MediaPicker from './MediaPicker'
import RichEditor from './RichEditor'
import { iconNames } from '@/lib/icons'

// Option lists loaded from the API are cached for the session.
const optionCache = {}
function useOptions(field) {
  const [opts, setOpts] = useState(() => (field.options ? field.options.map(norm) : optionCache[field.optionsFrom] || []))
  useEffect(() => {
    if (!field.optionsFrom) return
    if (optionCache[field.optionsFrom]) { setOpts(optionCache[field.optionsFrom]); return }
    api(`options/${field.optionsFrom}`).then((o) => { optionCache[field.optionsFrom] = o; setOpts(o) }).catch(() => {})
  }, [field.optionsFrom])
  return opts
}
const norm = (o) => (typeof o === 'object' ? o : { value: o, label: o })
export const clearOptionCache = () => { for (const k of Object.keys(optionCache)) delete optionCache[k] }

function Label({ field, children }) {
  return (
    <div className={`field ${field.half ? 'half' : ''}`}>
      {field.label && <label className="flabel">{field.label}</label>}
      {children}
      {field.help && <small className="fhelp">{field.help}</small>}
    </div>
  )
}

function ImageInput({ value, onChange }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="img-field">
      <div className="img-thumb">{value ? <img src={value} alt="" /> : <ImagePlus size={22} />}</div>
      <div className="img-ctl">
        <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="/media/photo.jpg or https://…" />
        <div>
          <button type="button" className="btn small" onClick={() => setOpen(true)}><ImagePlus size={14} /> Choose / upload</button>
          {value && <button type="button" className="btn small ghost" onClick={() => onChange('')}><X size={14} /> Remove</button>}
        </div>
      </div>
      <MediaPicker open={open} onClose={() => setOpen(false)} onSelect={onChange} />
    </div>
  )
}

function Select({ field, value, onChange }) {
  const opts = useOptions(field)
  const numeric = opts.length && typeof opts[0].value === 'number'
  const has = opts.some((o) => String(o.value) === String(value))
  // A required drop-down (no "none" choice) starts on its first option.
  useEffect(() => { if (field.blank === false && (value === '' || value == null) && opts.length) onChange(opts[0].value) }, [opts, value]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <select value={value ?? ''} onChange={(e) => onChange(numeric ? Number(e.target.value) : e.target.value)}>
      {field.blank !== false && <option value="">{field.blankLabel || '— none —'}</option>}
      {value !== '' && value != null && !has && <option value={value}>{String(value)}</option>}
      {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
}

function Strings({ field, value, onChange }) {
  const list = Array.isArray(value) ? value : []
  const move = (i, d) => { const n = [...list]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; onChange(n) }
  return (
    <div className="strings">
      {list.map((s, i) => (
        <div className="str-row" key={i}>
          <input value={s} placeholder={field.placeholder} onChange={(e) => onChange(list.map((x, k) => (k === i ? e.target.value : x)))} />
          <button type="button" className="icon-btn" onClick={() => move(i, -1)} aria-label="Move up" disabled={i === 0}><ArrowUp size={14} /></button>
          <button type="button" className="icon-btn" onClick={() => move(i, 1)} aria-label="Move down" disabled={i === list.length - 1}><ArrowDown size={14} /></button>
          <button type="button" className="icon-btn danger" onClick={() => onChange(list.filter((_, k) => k !== i))} aria-label="Remove"><Trash2 size={14} /></button>
        </div>
      ))}
      <button type="button" className="btn small" onClick={() => onChange([...list, ''])}><Plus size={14} /> {field.addLabel || 'Add'}</button>
    </div>
  )
}

function blank(fields) {
  const o = {}
  for (const f of fields) {
    if (f.type === 'group') o[f.name] = blank(f.fields)
    else if (f.type === 'list' || f.type === 'strings') o[f.name] = []
    else if (f.type === 'bool') o[f.name] = f.default ?? false
    else if (f.type === 'number') o[f.name] = f.default ?? 0
    else if (f.name) o[f.name] = f.default ?? ''
  }
  return o
}

function ListField({ field, value, onChange, path }) {
  const list = Array.isArray(value) ? value : []
  const [open, setOpen] = useState(() => new Set())
  const move = (i, d) => { const n = [...list]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; onChange(n) }
  const title = (it, i) => { const t = field.itemLabel && it?.[field.itemLabel]; return t ? String(t) : `${field.itemName || 'Item'} ${i + 1}` }
  return (
    <div className="list-field">
      {list.map((it, i) => {
        const isOpen = open.has(i) || list.length <= 1
        return (
          <div className="list-item" key={i}>
            <div className="list-head">
              <button type="button" className="list-toggle" onClick={() => setOpen((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n })} aria-expanded={isOpen}>
                <ChevronDown size={16} className={isOpen ? 'rot' : ''} /> <b>{title(it, i)}</b>
              </button>
              <button type="button" className="icon-btn" onClick={() => move(i, -1)} aria-label="Move up" disabled={i === 0}><ArrowUp size={14} /></button>
              <button type="button" className="icon-btn" onClick={() => move(i, 1)} aria-label="Move down" disabled={i === list.length - 1}><ArrowDown size={14} /></button>
              <button type="button" className="icon-btn danger" onClick={() => { if (window.confirm('Remove this item?')) onChange(list.filter((_, k) => k !== i)) }} aria-label="Remove"><Trash2 size={14} /></button>
            </div>
            {isOpen && <div className="list-body"><Fields fields={field.fields} value={it} onChange={(v) => onChange(list.map((x, k) => (k === i ? v : x)))} path={[...path, i]} /></div>}
          </div>
        )
      })}
      <button type="button" className="btn small" onClick={() => { onChange([...list, blank(field.fields)]); setOpen((s) => new Set(s).add(list.length)) }}><Plus size={14} /> {field.addLabel || `Add ${field.itemName?.toLowerCase() || 'item'}`}</button>
    </div>
  )
}

function TabsField({ field, value, onChange, path }) {
  const tabs = field.tabs || []
  const [active, setActive] = useState(tabs[0]?.id || '')
  const current = tabs.find((t) => t.id === active) || tabs[0]
  if (!current) return null
  return (
    <div className="adm-tabs-wrap">
      <div className="adm-tabs" role="tablist" aria-label={field.label || 'Form sections'}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={current.id === t.id}
            className={`adm-tab ${current.id === t.id ? 'on' : ''}`}
            onClick={() => setActive(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="adm-tab-panel" role="tabpanel">
        <Fields fields={current.fields} value={value} onChange={onChange} path={path} />
      </div>
    </div>
  )
}

function Field({ field, value, onChange, path }) {
  const set = onChange
  switch (field.type) {
    case 'tabs': return <TabsField field={field} value={value} onChange={set} path={path} />
    case 'heading': return <h3 className="form-heading">{field.label}</h3>
    case 'group': {
      const body = <Fields fields={field.fields} value={value || {}} onChange={set} path={path} />
      if (field.flat) return body
      return (
        <details className="group" open={!field.collapsed}>
          <summary><ChevronDown size={16} /> {field.label}{field.help && <small>{field.help}</small>}</summary>
          <div className="group-body">{body}</div>
        </details>
      )
    }
    case 'list': return <div className="field"><label className="flabel">{field.label}</label><ListField field={field} value={value} onChange={set} path={path} />{field.help && <small className="fhelp">{field.help}</small>}</div>
    case 'strings': return <Label field={field}><Strings field={field} value={value} onChange={set} /></Label>
    case 'richtext': return <div className="field"><label className="flabel">{field.label}</label><RichEditor value={value || ''} onChange={set} minHeight={field.minHeight || 260} placeholder={field.placeholder} />{field.help && <small className="fhelp">{field.help}</small>}</div>
    case 'textarea': return <Label field={field}><textarea rows={field.rows || 3} value={value ?? ''} placeholder={field.placeholder} onChange={(e) => set(e.target.value)} /></Label>
    case 'image': return <Label field={field}><ImageInput value={value} onChange={set} /></Label>
    case 'number': return <Label field={field}><input type="number" value={value ?? ''} min={field.min} max={field.max} step={field.step} onChange={(e) => set(e.target.value === '' ? '' : Number(e.target.value))} /></Label>
    case 'bool': return (
      <div className={`field ${field.half ? 'half' : ''}`}>
        <label className="check"><input type="checkbox" checked={!!value} onChange={(e) => set(e.target.checked)} /> <span>{field.label}</span></label>
        {field.help && <small className="fhelp">{field.help}</small>}
      </div>
    )
    case 'select': return <Label field={field}><Select field={field} value={value} onChange={set} /></Label>
    case 'icon': return <Label field={field}><Select field={{ ...field, options: iconNames, blank: false }} value={value} onChange={set} /></Label>
    case 'url': return <UrlField field={field} value={value} onChange={set} />
    case 'date': return <Label field={field}><input type="datetime-local" value={toLocal(value)} onChange={(e) => set(e.target.value ? new Date(e.target.value).toISOString() : '')} /></Label>
    case 'readonly': return <Label field={field}><div className="readonly">{value === '' || value == null ? '—' : String(value)}</div></Label>
    default: return <Label field={field}><input value={value ?? ''} placeholder={field.placeholder} maxLength={field.max} onChange={(e) => set(e.target.value)} /></Label>
  }
}

const toLocal = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d)) return ''
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

// Text input with suggestions of internal pages, treks and articles.
function UrlField({ field, value, onChange }) {
  const [links, setLinks] = useState(optionCache.links || [])
  useEffect(() => { if (!optionCache.links) api('options/links').then((o) => { optionCache.links = o; setLinks(o) }).catch(() => {}) }, [])
  const id = `dl-${field.name}-${field.label}`.replace(/\W/g, '')
  return (
    <Label field={field}>
      <input list={id} value={value ?? ''} placeholder="/page or https://…" onChange={(e) => onChange(e.target.value)} />
      <datalist id={id}>{links.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}</datalist>
    </Label>
  )
}

export function Fields({ fields, value, onChange, path = [] }) {
  const v = value || {}
  // Consecutive "half" fields share a row.
  return (
    <div className="fields">
      {fields.map((f, i) => (
        <Field
          key={`${f.name || f.label}-${i}`}
          field={f}
          value={f.type === 'tabs' ? v : (f.name ? v[f.name] : undefined)}
          path={f.type === 'tabs' ? path : [...path, f.name]}
          onChange={f.type === 'tabs' ? onChange : (nv) => onChange({ ...v, [f.name]: nv })}
        />
      ))}
    </div>
  )
}

export default function SchemaForm({ schema, value, onChange }) {
  return <Fields fields={schema} value={value} onChange={onChange} />
}
export { blank, getIn, setIn }
