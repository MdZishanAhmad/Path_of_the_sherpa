'use client'
import { useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import { api, useToast } from './client'
import SchemaForm, { clearOptionCache } from './SchemaForm'
import { settingSchemas } from './schemas'

export default function SettingsEditor({ settingKey }) {
  const def = settingSchemas[settingKey]
  const toast = useToast()
  const [value, setValue] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  useEffect(() => { api(`settings/${settingKey}`).then(setValue).catch((e) => toast(e.message, 'error')) }, [settingKey, toast])
  useEffect(() => {
    if (!dirty) return undefined
    const warn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  if (!value) return <p className="muted">Loading…</p>
  const save = async () => {
    setSaving(true)
    try { await api(`settings/${settingKey}`, { method: 'PUT', body: value }); clearOptionCache(); setDirty(false); toast('Settings saved') } catch (e) { toast(e.message, 'error') }
    setSaving(false)
  }
  return (
    <>
      <div className="page-head"><div><h1>{def.title}</h1><p className="muted">{def.intro}</p></div></div>
      <div className="card form-card-admin"><SchemaForm schema={def.fields} value={value} onChange={(v) => { setValue(v); setDirty(true) }} /></div>
      <div className="savebar"><span className="grow" />{dirty && <span className="muted">Unsaved changes</span>}<button type="button" className="btn primary" disabled={saving} onClick={save}><Save size={15} /> {saving ? 'Saving…' : 'Save settings'}</button></div>
    </>
  )
}
