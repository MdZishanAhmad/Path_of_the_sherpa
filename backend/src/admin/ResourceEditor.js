'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ExternalLink, Mail, Save, Trash2 } from 'lucide-react'
import { api, frontUrl, useToast } from './client'
import { ADMIN } from './config'
import SchemaForm, { clearOptionCache } from './SchemaForm'
import { deepMerge } from '@/lib/utils'
import { pagesSeed } from '@/lib/defaults.mjs'

export default function ResourceEditor({ name, id, schemaOverride, headingOverride }) {
  const cfg = ADMIN[name]
  const router = useRouter()
  const toast = useToast()
  const isNew = id === 'new'
  const [item, setItem] = useState(null)
  const [error, setError] = useState('')
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isNew) {
      setError('')
      setItem({ ...structuredClone(cfg.defaults), ...(name === 'posts' ? { publishedAt: new Date().toISOString() } : {}) })
      return undefined
    }
    const controller = new AbortController()
    setError('')
    api(`${name}/${id}`, { signal: controller.signal }).then((r) => {
      if (controller.signal.aborted) return
      if (name === 'pages') { const seed = pagesSeed.find((p) => p.slug === r.slug); r = { ...r, data: deepMerge(seed?.data || {}, r.data || {}), heroTitle: r.heroTitle || seed?.heroTitle || '', heroSub: r.heroSub ?? '' } }
      if (name === 'enquiries' && r.status === 'new') { api(`${name}/${id}`, { method: 'PUT', body: { status: 'read' } }).catch(() => {}); r = { ...r, status: 'read' } }
      setItem(r)
    }).catch((e) => {
      if (e?.name === 'AbortError' || controller.signal.aborted) return
      setError(e.message || 'Could not load item.')
      toast(e.message, 'error')
    })
    return () => controller.abort()
  }, [name, id, isNew, cfg, toast])

  useEffect(() => {
    if (!dirty) return undefined
    const warn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const schema = useMemo(() => schemaOverride || (cfg.schemaFor ? cfg.schemaFor(item) : cfg.schema), [cfg, item, schemaOverride])
  if (error) return <div className="error-banner" role="alert"><span>{error}</span><Link className="btn small" href={`/admin/${name}`}>Back to {cfg.title}</Link></div>
  if (!item) return <p className="muted">Loading…</p>

  const save = async () => {
    setSaving(true)
    try {
      const saved = await api(isNew ? name : `${name}/${id}`, { method: isNew ? 'POST' : 'PUT', body: item })
      clearOptionCache()
      setDirty(false)
      toast('Saved')
      if (isNew) router.replace(`/admin/${name}/${saved.id}`)
      else setItem((cur) => ({ ...cur, ...saved, ...(name === 'pages' ? { data: cur.data } : {}) }))
    } catch (e) { toast(e.message, 'error') }
    setSaving(false)
  }
  const remove = async () => {
    if (!window.confirm(item.system ? 'Reset this built-in page to its default content?' : 'Delete this permanently?')) return
    try { await api(`${name}/${id}`, { method: 'DELETE' }); setDirty(false); toast('Deleted'); router.push(`/admin/${name}`) } catch (e) { toast(e.message, 'error') }
  }
  const heading = headingOverride || (isNew ? (cfg.newLabel || 'New') : item.title || item.name || item.question || item.caption || item.email || `Edit ${cfg.singular}`)
  const viewUrl = !isNew && cfg.view ? cfg.view(item) : null
  const canDelete = !isNew

  return (
    <>
      <div className="page-head">
        <div><Link href={`/admin/${name}`} className="back"><ArrowLeft size={15} /> {cfg.title}</Link><h1>{heading}</h1></div>
        <div className="head-actions">
          {cfg.replyTo && item.email && <a className="btn" href={`mailto:${item.email}?subject=${encodeURIComponent(`Re: ${item.subject || 'Your enquiry'}`)}`}><Mail size={15} /> Reply by email</a>}
          {viewUrl && <a className="btn" href={frontUrl(viewUrl)} target="_blank" rel="noreferrer"><ExternalLink size={15} /> View</a>}
        </div>
      </div>
      <div className="card form-card-admin">
        <SchemaForm schema={schema} value={item} onChange={(v) => { setItem(v); setDirty(true) }} />
      </div>
      <div className="savebar">
        {canDelete && <button type="button" className="btn danger-ghost" onClick={remove}><Trash2 size={15} /> {item.system ? 'Reset to defaults' : 'Delete'}</button>}
        <span className="grow" />
        {dirty && <span className="muted">Unsaved changes</span>}
        <button type="button" className="btn primary" disabled={saving} onClick={save}><Save size={15} /> {saving ? 'Saving…' : isNew ? 'Create' : 'Save changes'}</button>
      </div>
    </>
  )
}
