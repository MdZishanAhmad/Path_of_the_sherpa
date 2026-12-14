'use client'
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Search, Trash2, Upload } from 'lucide-react'
import { api, uploadFiles, useToast } from './client'

const size = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)

export default function MediaLibrary() {
  const toast = useToast()
  const [items, setItems] = useState([])
  const [sel, setSel] = useState(null)
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [drag, setDrag] = useState(false)
  const input = useRef(null)

  useEffect(() => { api('media?all=1').then((d) => setItems(d.items)).catch((e) => toast(e.message, 'error')) }, [toast])

  const upload = async (files) => {
    if (!files?.length) return
    setBusy(true)
    try { const saved = await uploadFiles(files); setItems((l) => [...saved, ...l]); setSel(saved[0]); toast(`${saved.length} uploaded`) } catch (e) { toast(e.message, 'error') }
    setBusy(false)
  }
  const saveAlt = async () => { try { await api(`media/${sel.id}`, { method: 'PUT', body: { alt: sel.alt } }); setItems((l) => l.map((m) => (m.id === sel.id ? { ...m, alt: sel.alt } : m))); toast('Saved') } catch (e) { toast(e.message, 'error') } }
  const del = async () => {
    if (!window.confirm('Delete this image? Pages that still use it will show a broken image.')) return
    try { await api(`media/${sel.id}`, { method: 'DELETE' }); setItems((l) => l.filter((m) => m.id !== sel.id)); setSel(null); toast('Deleted') } catch (e) { toast(e.message, 'error') }
  }
  const copy = async () => { try { await navigator.clipboard.writeText(`${window.location.origin}/media/${sel.filename}`); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* ignore */ } }
  const shown = items.filter((m) => !q || `${m.originalName} ${m.alt}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <div className="page-head">
        <div><h1>Media library</h1><p className="muted">Images you upload here can be chosen in any image field and inside the text editor.</p></div>
        <div className="head-actions">
          <button type="button" className="btn primary" disabled={busy} onClick={() => input.current?.click()}><Upload size={15} /> {busy ? 'Uploading…' : 'Upload images'}</button>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = '' }} />
        </div>
      </div>
      <div className="toolbar"><label className="input-icon"><Search size={15} /><input placeholder="Search images…" value={q} onChange={(e) => setQ(e.target.value)} /></label><span className="muted count">{items.length} images</span></div>
      <div className="media-layout">
        <div className={`card media-drop ${drag ? 'drag' : ''}`} onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files) }}>
          <div className="media-grid">
            {shown.map((m) => <button type="button" key={m.id} className={`media-tile ${sel?.id === m.id ? 'on' : ''}`} onClick={() => setSel(m)}><img src={`/media/${m.filename}`} alt={m.alt || m.originalName} loading="lazy" /><span>{m.originalName}</span></button>)}
            {!shown.length && <p className="muted pad">Drag images here or use “Upload images”. The photos that came with the original site live in the site’s /images folder and can be used by typing their path (e.g. /images/everest-base-camp.jpg).</p>}
          </div>
        </div>
        {sel && (
          <aside className="card media-detail">
            <img src={`/media/${sel.filename}`} alt="" />
            <p><b>{sel.originalName}</b><br /><span className="muted">{size(sel.size)} · {sel.mime.replace('image/', '').toUpperCase()}</span></p>
            <label className="flabel">Description (alt text)</label>
            <input value={sel.alt || ''} onChange={(e) => setSel({ ...sel, alt: e.target.value })} onBlur={saveAlt} placeholder="Describe the image for screen readers" />
            <label className="flabel">Address</label>
            <input readOnly value={`/media/${sel.filename}`} onFocus={(e) => e.target.select()} />
            <div className="row-actions"><button type="button" className="btn small" onClick={copy}>{copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy link'}</button><button type="button" className="btn small danger-ghost" onClick={del}><Trash2 size={14} /> Delete</button></div>
          </aside>
        )}
      </div>
    </>
  )
}
