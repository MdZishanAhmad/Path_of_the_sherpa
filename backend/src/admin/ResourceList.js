'use client'
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowDown, ArrowUp, Download, ExternalLink, Pencil, Plus, Search, Sparkles, Star, Trash2, RotateCcw } from 'lucide-react'
import { api, frontUrl, useToast } from './client'
import { ADMIN } from './config'

const fmtDate = (v) => (v ? new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')

export default function ResourceList({ name }) {
  const cfg = ADMIN[name]
  const toast = useToast()
  const sp = useSearchParams()
  const spType = sp.get('type') || ''
  const [rows, setRows] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [filters, setFilters] = useState(() => (spType ? { type: spType } : {}))
  const [opts, setOpts] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const reqRef = useRef(null)
  const mountedType = useRef(spType)
  const pageSize = 20
  const filtering = !!q || Object.values(filters).some(Boolean)

  useEffect(() => {
    if (mountedType.current === spType) return
    mountedType.current = spType
    setFilters(spType ? { type: spType } : {})
    setPage(1)
  }, [spType])

  // Dropdown values for "option" columns and filters (e.g. trek names, FAQ groups).
  useEffect(() => {
    const controller = new AbortController()
    const need = new Set([...cfg.columns.filter((c) => c.optionsFrom).map((c) => c.optionsFrom), ...(cfg.filters || []).filter((f) => f.optionsFrom).map((f) => f.optionsFrom)])
    need.forEach((n) => {
      api(`options/${n}`, { signal: controller.signal })
        .then((o) => setOpts((s) => ({ ...s, [n]: o })))
        .catch(() => {})
    })
    return () => controller.abort()
  }, [cfg])

  const load = useCallback(async () => {
    reqRef.current?.abort()
    const controller = new AbortController()
    reqRef.current = controller
    setLoading(true)
    setError('')
    const p = new URLSearchParams()
    if (cfg.orderable) p.set('all', '1'); else { p.set('page', page); p.set('pageSize', pageSize) }
    if (q && !cfg.orderable) p.set('q', q)
    for (const [k, v] of Object.entries(filters)) if (v) p.set(k, v)
    try {
      const d = await api(`${name}?${p}`, { signal: controller.signal })
      if (controller.signal.aborted) return
      setRows(d.items)
      setTotal(d.total)
    } catch (e) {
      if (e?.name === 'AbortError' || controller.signal.aborted) return
      setError(e.message || 'Could not load records.')
      toast(e.message, 'error')
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }, [name, cfg.orderable, page, q, filters, toast])

  useEffect(() => {
    const t = setTimeout(load, q ? 250 : 0)
    return () => {
      clearTimeout(t)
      reqRef.current?.abort()
    }
  }, [load, q])

  const shown = useMemo(() => (cfg.orderable && q ? rows.filter((r) => JSON.stringify(r).toLowerCase().includes(q.toLowerCase())) : rows), [rows, q, cfg.orderable])

  const patch = async (row, body) => {
    try { const upd = await api(`${name}/${row.id}`, { method: 'PUT', body }); setRows((l) => l.map((r) => (r.id === row.id ? { ...r, ...upd } : r))) } catch (e) { toast(e.message, 'error') }
  }
  const remove = async (row) => {
    const label = row.title || row.name || row.question || row.caption || row.email || 'this item'
    const msg = row.system ? `Reset “${label}” to its default content? Your edits to this built-in page will be lost (the page itself stays on the website).` : `Delete “${label}”? This cannot be undone.`
    if (!window.confirm(msg)) return
    try { await api(`${name}/${row.id}`, { method: 'DELETE' }); if (row.system) { toast('Reset to defaults'); load() } else { setRows((l) => l.filter((r) => r.id !== row.id)); setTotal((n) => n - 1); toast('Deleted') } } catch (e) { toast(e.message, 'error') }
  }
  const move = async (i, d) => {
    const j = i + d
    if (j < 0 || j >= rows.length) return
    const n = [...rows]; [n[i], n[j]] = [n[j], n[i]]
    setRows(n)
    try { await api(`${name}/reorder`, { method: 'POST', body: { ids: n.map((r) => r.id) } }) } catch (e) { toast(e.message, 'error'); load() }
  }

  const label = (c, v) => (opts[c.optionsFrom] || []).find((o) => String(o.value) === String(v))?.label || v || '—'

  const cell = (r, c) => {
    const v = r[c.key]
    if (c.hideIf?.(r)) return <span className="muted">—</span>
    switch (c.type) {
      case 'link': return <Link className="row-link" href={`/admin/${name}/${r.id}`}>{v || '(untitled)'}</Link>
      case 'image': return v ? <img className="thumb" src={v} alt="" loading="lazy" /> : <span className="thumb empty" />
      case 'toggle': return <button type="button" className={`switch ${v ? 'on' : ''}`} role="switch" aria-checked={!!v} aria-label={c.label} onClick={() => patch(r, { [c.key]: !v })}><i /></button>
      case 'badge': return v ? <span className={`badge b-${String(v).toLowerCase()}`}>{v}</span> : null
      case 'date': return <span className="nowrap">{fmtDate(v)}</span>
      case 'money': return `$${Number(v || 0).toLocaleString('en-US')}`
      case 'slug': return <code>{v === 'home' ? '/' : `/${v}`}</code>
      case 'stars': return <span className="stars-sm"><Star size={13} fill="currentColor" /> {v}</span>
      case 'option': return label(c, v)
      default: return v
    }
  }

  const pages = Math.max(1, Math.ceil(total / pageSize))
  return (
    <>
      <div className="page-head">
        <div><h1>{cfg.title}</h1>{cfg.intro && <p className="muted">{cfg.intro}</p>}</div>
        <div className="head-actions">
          {cfg.exportUrl && <a className="btn" href={cfg.exportUrl}><Download size={15} /> Export CSV</a>}
          {name === 'treks' && <Link className="btn" href="/admin/treks/import"><Sparkles size={15} /> AI Import</Link>}
          {!cfg.noCreate && <Link className="btn primary" href={`/admin/${name}/new`}><Plus size={15} /> {cfg.newLabel || 'Add new'}</Link>}
        </div>
      </div>

      <div className="toolbar">
        <label className="input-icon"><Search size={15} /><input placeholder={`Search ${cfg.title.toLowerCase()}…`} value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} /></label>
        {(cfg.filters || []).map((f) => (
          <select key={f.key} value={filters[f.key] || ''} aria-label={f.label} onChange={(e) => { setFilters({ ...filters, [f.key]: e.target.value }); setPage(1) }}>
            {f.optionsFrom ? <><option value="">All</option>{(opts[f.optionsFrom] || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</> : f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        ))}
        <span className="muted count">{cfg.orderable ? shown.length : total} {cfg.title.toLowerCase()}</span>
      </div>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button type="button" className="btn small" onClick={load}>Retry</button>
        </div>
      )}

      <div className="card table-card">
        <table className="table">
          <thead><tr>{cfg.orderable && <th style={{ width: 70 }}>Order</th>}{cfg.columns.map((c) => <th key={c.key}>{c.label}</th>)}<th style={{ width: 1 }} /></tr></thead>
          <tbody>
            {shown.map((r, i) => (
              <tr key={r.id}>
                {cfg.orderable && <td><div className="mv"><button type="button" className="icon-btn" disabled={filtering} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp size={14} /></button><button type="button" className="icon-btn" disabled={filtering} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown size={14} /></button></div></td>}
                {cfg.columns.map((c) => <td key={c.key}>{cell(r, c)}</td>)}
                <td>
                  <div className="row-actions">
                    {(cfg.quick || []).filter((a) => a.show(r)).map((a) => <button key={a.label} type="button" className="btn small" onClick={() => patch(r, a.patch)}>{a.label}</button>)}
                    <Link className="icon-btn edit" href={`/admin/${name}/${r.id}`} aria-label="Edit" title="Edit"><Pencil size={15} /></Link>
                    {cfg.view && <a className="icon-btn" href={frontUrl(cfg.view(r))} target="_blank" rel="noreferrer" aria-label="View on website" title="View on website"><ExternalLink size={15} /></a>}
                    <button type="button" className="icon-btn danger" onClick={() => remove(r)} aria-label={r.system ? 'Reset to defaults' : 'Delete'} title={r.system ? 'Reset to defaults' : 'Delete'}>{r.system ? <RotateCcw size={15} /> : <Trash2 size={15} />}</button>
                  </div>
                </td>
              </tr>
            ))}
            {!shown.length && <tr><td colSpan={cfg.columns.length + 2} className="empty-cell">{loading ? 'Loading…' : error ? 'Failed to load data.' : 'Nothing here yet.'}</td></tr>}
          </tbody>
        </table>
      </div>

      {!cfg.orderable && pages > 1 && (
        <div className="pager">
          <button type="button" className="btn small" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="muted">Page {page} of {pages}</span>
          <button type="button" className="btn small" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </>
  )
}
