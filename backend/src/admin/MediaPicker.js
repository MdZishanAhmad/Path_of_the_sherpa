'use client'
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react'
import { Folder, FolderPlus, ImagePlus, Search, Upload, X } from 'lucide-react'
import { api, uploadFiles, useToast } from './client'

// Modal to choose an uploaded image (or upload a new one). Calls onSelect(url).
export default function MediaPicker({ open, onClose, onSelect }) {
  const toast = useToast()
  const [items, setItems] = useState([])
  const [folders, setFolders] = useState([])
  const [folder, setFolder] = useState('__all__')
  const [creating, setCreating] = useState(false)
  const [newFolder, setNewFolder] = useState('')
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const input = useRef(null)

  useEffect(() => {
    if (!open) return
    Promise.all([api('media?all=1'), api('media-folders')])
      .then(([m, f]) => { setItems(m.items); setFolders(f.folders || []) })
      .catch((e) => toast(e.message, 'error'))
  }, [open, toast])

  if (!open) return null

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
      toast(`${saved.length} image${saved.length > 1 ? 's' : ''} uploaded`)
    } catch (e) { toast(e.message, 'error') }
    setBusy(false)
  }

  const shown = items.filter((m) => {
    if (folder === '__unfiled__' && m.folder) return false
    if (folder !== '__all__' && folder !== '__unfiled__' && m.folder !== folder) return false
    if (q && !`${m.originalName} ${m.alt} ${m.folder || ''}`.toLowerCase().includes(q.toLowerCase())) return false
    return true
  })

  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Choose an image" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Choose an image</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="modal-tools">
          <label className="input-icon"><Search size={15} /><input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <button type="button" className="btn primary" disabled={busy} onClick={() => input.current?.click()}>
            <Upload size={15} /> {busy ? 'Uploading…' : targetFolder ? `Upload to ${targetFolder}` : 'Upload images'}
          </button>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = '' }} />
        </div>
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
          {shown.map((m) => (
            <button type="button" key={m.id} className="media-tile" onClick={() => { onSelect(`/media/${m.filename}`); onClose() }}>
              <img src={`/media/${m.filename}`} alt={m.alt || m.originalName} loading="lazy" /><span>{m.originalName}</span>
            </button>
          ))}
          {!shown.length && <p className="muted pad">{targetFolder ? `No images in “${targetFolder}” yet. Click “Upload to ${targetFolder}” above to add images here.` : 'No uploaded images yet. Upload some, or paste an image address in the field instead.'}</p>}
        </div>
      </div>
    </div>
  )
}

export function ImagePlusIcon() { return <ImagePlus size={15} /> }
