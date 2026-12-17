'use client'
import { useCallback, useEffect, useState } from 'react'
import { Plus, Save, Trash2 } from 'lucide-react'
import { api, useToast } from './client'
import SchemaForm, { clearOptionCache } from './SchemaForm'
import { bool, list, select, text, url } from './schemas'

const itemFields = (header) => [
  text('label', 'Link text', { half: true }), url('url', 'Link to', { half: true }),
  ...(header ? [text('description', 'Small text under the link (dropdowns only)')] : []),
  bool('newTab', 'Open in a new tab', { half: true }), bool('visible', 'Visible', { half: true }),
]
const schemaFor = (menu) => {
  const header = menu.location === 'header'
  return [
    text('title', header ? 'Menu name' : 'Column heading'),
    bool('visible', header ? 'Show the menu' : 'Show this column in the footer'),
    ...(header ? [] : [select('autoSource', 'Automatic links', { options: [{ value: 'treks', label: 'All published treks' }, { value: 'regions', label: 'All regions' }, { value: 'activities', label: 'All activities' }], blankLabel: 'None — only my own links', help: 'New items appear here by themselves. Your own links are added after them.' })]),
    list('items', header ? 'Menu links' : 'Links', [
      ...itemFields(header),
      ...(header ? [
        select('autoChildren', 'Dropdown content', { options: [{ value: 'treks', label: 'Mega menu: regions → their treks (automatic)' }, { value: 'activities', label: 'Mega menu: activities → their treks (automatic)' }, { value: 'regions', label: 'Regions list (automatic)' }], blankLabel: 'My own sub-links only', help: 'Automatic menus update themselves when you add treks, regions or activities. Your own sub-links are added as “quick links”.' }),
        list('children', 'Sub-links (dropdown)', itemFields(true), { itemLabel: 'label', itemName: 'Sub-link', addLabel: 'Add sub-link' }),
      ] : []),
    ], { itemLabel: 'label', itemName: 'Link', addLabel: 'Add link' }),
  ]
}

const fromApi = (m) => m
const toApi = (m) => ({ title: m.title, visible: m.visible, autoSource: m.autoSource || '', items: m.items })

export default function MenuManager() {
  const toast = useToast()
  const [menus, setMenus] = useState([])
  const [sel, setSel] = useState(null)
  const [draft, setDraft] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [newTitle, setNewTitle] = useState('')

  const load = useCallback(async (keep) => {
    setLoading(true)
    try {
      const d = (await api('menus')).map(fromApi)
      setMenus(d)
      const pick = d.find((m) => m.id === (keep ?? sel)) || d[0]
      if (pick) { setSel(pick.id); setDraft(structuredClone(pick)); setDirty(false) }
    } finally {
      setLoading(false)
    }
  }, [sel])
  useEffect(() => { load().catch((e) => toast(e.message, 'error')) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (m) => {
    if (dirty && !window.confirm('Discard unsaved changes to this menu?')) return
    setSel(m.id); setDraft(structuredClone(m)); setDirty(false)
  }
  const save = async () => {
    setSaving(true)
    try { await api(`menus/${draft.id}`, { method: 'PUT', body: toApi(draft) }); clearOptionCache(); toast('Menu saved'); await load(draft.id) } catch (e) { toast(e.message, 'error') }
    setSaving(false)
  }
  const add = async () => {
    if (!newTitle.trim()) return
    try { const r = await api('menus', { method: 'POST', body: { title: newTitle } }); setNewTitle(''); await load(r.id) } catch (e) { toast(e.message, 'error') }
  }
  const remove = async () => {
    if (!window.confirm(`Delete the “${draft.title}” column?`)) return
    try { await api(`menus/${draft.id}`, { method: 'DELETE' }); toast('Deleted'); setSel(null); await load(null) } catch (e) { toast(e.message, 'error') }
  }

  if (loading && !draft) return <p className="muted">Loading…</p>

  return (
    <>
      <div className="page-head"><div><h1>Navigation & footer</h1><p className="muted">Edit the main menu in the header and every link column in the footer. Changes appear on the live site straight away.</p></div></div>
      <div className="menu-layout">
        <aside className="card menu-list">
          <h4>Header</h4>
          {menus.filter((m) => m.location === 'header').map((m) => <button key={m.id} type="button" className={sel === m.id ? 'on' : ''} onClick={() => choose(m)}>{m.title}</button>)}
          <h4>Footer columns</h4>
          {menus.filter((m) => m.location === 'footer').map((m) => <button key={m.id} type="button" className={sel === m.id ? 'on' : ''} onClick={() => choose(m)}>{m.title}{!m.visible && <small> (hidden)</small>}</button>)}
          <div className="add-col">
            <input placeholder="New column heading" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
            <button type="button" className="btn small" onClick={add}><Plus size={14} /> Add</button>
          </div>
          <p className="muted small">Footer bottom links, contact details and newsletter text are in Settings → Site settings.</p>
        </aside>
        <div>
          {draft && (
            <>
              <div className="card form-card-admin"><SchemaForm schema={schemaFor(draft)} value={draft} onChange={(v) => { setDraft(v); setDirty(true) }} /></div>
              <div className="savebar">
                {draft.location === 'footer' && <button type="button" className="btn danger-ghost" onClick={remove}><Trash2 size={15} /> Delete column</button>}
                <span className="grow" />{dirty && <span className="muted">Unsaved changes</span>}
                <button type="button" className="btn primary" disabled={saving} onClick={save}><Save size={15} /> {saving ? 'Saving…' : 'Save menu'}</button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
