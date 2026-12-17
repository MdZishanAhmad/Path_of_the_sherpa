'use client'
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Folder, FolderPlus, Search, Trash2, Upload } from 'lucide-react'
import { api, uploadFiles, useToast } from './client'

const size = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)

export default function MediaLibrary() {
  const toast = useToast()
  const [items, setItems] = useState([])
  const [folders, setFolders] = useState([])
  const [folder, setFolder] = useState('__all__')
  const [creating, setCreating] = useState(false)
  const [newFolder, setNewFolder] = useState('')
  const [sel, setSel] = useState(null)
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [drag, setDrag] = useState(false)
  const input = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    Promise.all([
      api('media?all=1', { signal: controller.signal }),
      api('media-folders', { signal: controller.signal }),
    ])
      .then(([d, f]) => {
        if (controller.signal.aborted) return
        setItems(d.items)
        setFolders(f.folders || [])
      })
      .catch((e) => { if (e?.name !== 'AbortError' && !controller.signal.aborted) toast(e.message, 'error') })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [toast])

  const targetFolder = folder === '__all__' || folder === '__unfiled__' ? '' : folder

  const createFolder = async (e) => {
    e.preventDefault()
    const name = newFolder.trim()
    if (!name) return
    try {
      const res = await api('media-folders', { method: 'POST', body: { name } })
      setFolders(res.folders || [])
      setFolder(res.name)
      setNewFolder('')
      setCreating(false)
      toast(`Folder “${res.name}” created`)
    } catch (err) { toast(err.message, 'error') }
  }

  const upload = async (files) => {
    if (!files?.length) return
    setBusy(true)
    try {
      const saved = await uploadFiles(files, targetFolder)
      setItems((l) => [...saved, ...l])
      if (targetFolder && !folders.includes(targetFolder)) setFolders((f) => [...f, targetFolder].sort())
      setSel(saved[0])
      toast(`${saved.length} uploaded`)
    } catch (e) { toast(e.message, 'error') }
    setBusy(false)
  }

  const saveMeta = async (patch) => {
    try {
      const next = { ...sel, ...patch }
      setSel(next)
      await api(`media/${sel.id}`, { method: 'PUT', body: patch })
      setItems((l) => l.map((m) => (m.id === sel.id ? { ...m, ...patch } : m)))
      toast('Saved')
    } catch (e) { toast(e.message, 'error') }
  }

  const del = async () => {
    if (!window.confirm('Delete this image? Pages that still use it will show a broken image.')) return
    try { await api(`media/${sel.id}`, { method: 'DELETE' }); setItems((l) => l.filter((m) => m.id !== sel.id)); setSel(null); toast('Deleted') } catch (e) { toast(e.message, 'error') }
  }

  const copy = async () => { try { await navigator.clipboard.writeText(`${window.location.origin}/media/${sel.filename}`); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* ignore */ } }

  const shown = items.filter((m) => {
    if (folder === '__unfiled__' && m.folder) return false
    if (folder !== '__all__' && folder !== '__unfiled__' && m.folder !== folder) return false
    if (q && !`${m.originalName} ${m.alt} ${m.folder || ''}`.toLowerCase().includes(q.toLowerCase())) return false
    return true
  })

  return (
    <>
      <div className="page-head">
        <div><h1>Media library</h1><p className="muted">Organize images into folders and choose them in any image field or inside the text editor.</p></div>
        <div className="head-actions">
          <button type="button" className="btn primary" disabled={busy} onClick={() => input.current?.click()}>
            <Upload size={15} /> {busy ? 'Uploading…' : targetFolder ? `Upload to ${targetFolder}` : 'Upload images'}
          </button>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = '' }} />
        </div>
      </div>
      <div className="toolbar"><label className="input-icon"><Search size={15} /><input placeholder="Search images…" value={q} onChange={(e) => setQ(e.target.value)} /></label><span className="muted count">{shown.length} of {items.length} images</span></div>
      <div className="media-layout">
        <div className={`card media-drop ${drag ? 'drag' : ''}`} onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files) }}>
          <div className="media-folders">
            <button type="button" className={`folder-pill ${folder === '__all__' ? 'on' : ''}`} onClick={() => setFolder('__all__')}>All ({items.length})</button>
            <button type="button" className={`folder-pill ${folder === '__unfiled__' ? 'on' : ''}`} onClick={() => setFolder('__unfiled__')}>Unfiled</button>
            {folders.map((f) => (
              <button type="button" key={f} className={`folder-pill ${folder === f ? 'on' : ''}`} onClick={() => setFolder(f)}>
                <Folder size={13} /> {f}
              </button>
            ))}
            {creating ? (
              <form className="folder-new" onSubmit={createFolder}>
                <input autoFocus placeholder="Folder name…" value={newFolder} onChange={(e) => setNewFolder(e.target.value)} />
                <button type="submit" className="btn small primary">Add</button>
                <button type="button" className="btn small" onClick={() => { setCreating(false); setNewFolder('') }}>Cancel</button>
              </form>
            ) : (
              <button type="button" className="folder-pill" onClick={() => setCreating(true)}><FolderPlus size={13} /> New folder</button>
            )}
          </div>
          <div className="media-grid">
            {shown.map((m) => <button type="button" key={m.id} className={`media-tile ${sel?.id === m.id ? 'on' : ''}`} onClick={() => setSel(m)}><img src={`/media/${m.filename}`} alt={m.alt || m.originalName} loading="lazy" /><span>{m.originalName}</span></button>)}
            {!shown.length && <p className="muted pad">{loading ? 'Loading…' : targetFolder ? `No images in “${targetFolder}” yet. Drag images here or click “Upload to ${targetFolder}”.` : 'Drag images here or use “Upload images”. The photos that came with the original site live in the site’s /images folder and can be used by typing their path (e.g. /images/everest-base-camp.jpg).'}</p>}
          </div>
        </div>
        {sel && (
          <aside className="card media-detail">
            <img src={`/media/${sel.filename}`} alt="" />
            <p><b>{sel.originalName}</b><br /><span className="muted">{size(sel.size)} · {sel.mime.replace('image/', '').toUpperCase()}</span></p>
            <label className="flabel">Folder</label>
            <select value={sel.folder || ''} onChange={(e) => saveMeta({ folder: e.target.value })}>
              <option value="">Unfiled</option>
              {folders.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
            <label className="flabel">Description (alt text)</label>
            <input value={sel.alt || ''} onChange={(e) => setSel({ ...sel, alt: e.target.value })} onBlur={() => saveMeta({ alt: sel.alt })} placeholder="Describe the image for screen readers" />
            <label className="flabel">Address</label>
            <input readOnly value={`/media/${sel.filename}`} onFocus={(e) => e.target.select()} />
            <div className="row-actions"><button type="button" className="btn small" onClick={copy}>{copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy link'}</button><button type="button" className="btn small danger-ghost" onClick={del}><Trash2 size={14} /> Delete</button></div>
          </aside>
        )}
      </div>
    </>
  )
}
