'use client'
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Search, Upload, X } from 'lucide-react'
import { api, uploadFiles, useToast } from './client'

// Modal to choose an uploaded image (or upload a new one). Calls onSelect(url).
export default function MediaPicker({ open, onClose, onSelect }) {
  const toast = useToast()
  const [items, setItems] = useState([])
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const input = useRef(null)

  useEffect(() => {
    if (!open) return
    api('media?all=1').then((d) => setItems(d.items)).catch((e) => toast(e.message, 'error'))
  }, [open, toast])

  if (!open) return null
  const upload = async (files) => {
    if (!files?.length) return
    setBusy(true)
    try {
      const saved = await uploadFiles(files)
      setItems((l) => [...saved, ...l])
      toast(`${saved.length} image${saved.length > 1 ? 's' : ''} uploaded`)
    } catch (e) { toast(e.message, 'error') }
    setBusy(false)
  }
  const shown = items.filter((m) => !q || `${m.originalName} ${m.alt}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Choose an image" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Choose an image</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="modal-tools">
          <label className="input-icon"><Search size={15} /><input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <button type="button" className="btn primary" disabled={busy} onClick={() => input.current?.click()}><Upload size={15} /> {busy ? 'Uploading…' : 'Upload images'}</button>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = '' }} />
        </div>
        <div className="media-grid">
          {shown.map((m) => (
            <button type="button" key={m.id} className="media-tile" onClick={() => { onSelect(`/media/${m.filename}`); onClose() }}>
              <img src={`/media/${m.filename}`} alt={m.alt || m.originalName} loading="lazy" /><span>{m.originalName}</span>
            </button>
          ))}
          {!shown.length && <p className="muted pad">No uploaded images yet. Upload some, or paste an image address in the field instead.</p>}
        </div>
      </div>
    </div>
  )
}

export function ImagePlusIcon() { return <ImagePlus size={15} /> }
