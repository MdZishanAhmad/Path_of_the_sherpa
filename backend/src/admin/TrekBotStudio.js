'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangle, ArrowLeft, ArrowUpRight, BookOpen, CheckCircle2, ChevronDown,
  ChevronRight, FileUp, History, KeyRound, Loader2, Mountain, Pause, Play, RotateCcw,
  Save, ShieldCheck, Sparkles, Trash2,
} from 'lucide-react'
import { BOT_TONE_PRESETS } from '@/lib/trip-import/botTonePresets'
import { api, useToast } from './client'

const HISTORY_KEY = 'sherpa_bot_import_history'
const MAX_HISTORY = 20

function loadHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY) || '[]'
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch { return [] }
}

function pushHistory(entry) {
  try {
    const next = [entry, ...loadHistory()].slice(0, MAX_HISTORY)
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
    return next
  } catch { return [] }
}

export default function TrekBotStudio({ initialSettings }) {
  const toast = useToast()
  const [settings, setSettings] = useState(initialSettings || { hasGeminiKey: false, geminiModel: 'gemini-3.8-flash' })
  const [showSettings, setShowSettings] = useState(!initialSettings?.hasGeminiKey && !initialSettings?.hasOpenAiKey)
  const [geminiApiKey, setGeminiApiKey] = useState('')
  const [geminiModel, setGeminiModel] = useState(initialSettings?.geminiModel || 'gemini-3.8-flash')
  const [openaiApiKey, setOpenaiApiKey] = useState('')
  const [unsplashAccessKey, setUnsplashAccessKey] = useState('')
  const [pexelsApiKey, setPexelsApiKey] = useState('')
  const [savingKeys, setSavingKeys] = useState(false)

  const [contentType, setContentType] = useState('trek')
  const [tone, setTone] = useState('editorial')
  const [customTone, setCustomTone] = useState('')
  const [duplicatePolicy, setDuplicatePolicy] = useState('update_draft')
  const [autoLinkMedia, setAutoLinkMedia] = useState(true)

  const [urlLines, setUrlLines] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [queue, setQueue] = useState([])
  const [history, setHistory] = useState([])
  const [running, setRunning] = useState(false)
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)
  const fileInputRef = useRef(null)

  useEffect(() => { setHistory(loadHistory()) }, [])

  const addFiles = useCallback((fileList) => {
    const incoming = Array.from(fileList || []).filter((f) => /\.(pdf|docx)$/i.test(f.name))
    if (!incoming.length) {
      toast('Only .pdf and .docx files are supported.', 'error')
      return
    }
    setQueue((prev) => {
      const existing = new Set(prev.map((q) => `${q.contentType}:${q.label}`))
      const additions = incoming
        .filter((f) => !existing.has(`${contentType}:${f.name}`))
        .map((f) => ({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          label: f.name,
          contentType,
          file: f,
          status: 'queued',
        }))
      if (additions.length < incoming.length) toast('Duplicate file(s) already in queue skipped.')
      return [...prev, ...additions]
    })
  }, [contentType, toast])

  const addUrls = () => {
    const lines = urlLines.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
    if (!lines.length) return
    const valid = []
    for (const line of lines) {
      try {
        const u = new URL(line)
        if (u.protocol === 'http:' || u.protocol === 'https:') valid.push(u.toString())
      } catch { /* skip invalid */ }
    }
    if (!valid.length) { toast('Enter valid http:// or https:// URLs.', 'error'); return }
    setQueue((prev) => {
      const existing = new Set(prev.map((q) => `${q.contentType}:${q.url || q.label}`))
      const additions = valid
        .filter((u) => !existing.has(`${contentType}:${u}`))
        .map((u) => ({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          label: u,
          contentType,
          url: u,
          status: 'queued',
        }))
      return [...prev, ...additions]
    })
    setUrlLines('')
  }

  const processItem = async (item) => {
    setQueue((prev) => prev.map((q) => (q.id === item.id ? { ...q, status: 'running', error: undefined } : q)))
    try {
      let res
      if (item.file) {
        const fd = new FormData()
        fd.append('file', item.file)
        fd.append('tone', tone)
        fd.append('customTone', customTone)
        fd.append('contentType', item.contentType)
        fd.append('duplicatePolicy', duplicatePolicy)
        fd.append('autoLinkMedia', String(autoLinkMedia))
        res = await fetch('/api/admin/treks/bot-import', { method: 'POST', body: fd })
      } else {
        res = await fetch('/api/admin/treks/bot-import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: item.url,
            tone,
            customTone,
            contentType: item.contentType,
            duplicatePolicy,
            autoLinkMedia,
          }),
        })
      }

      if (res.status === 401) { window.location.href = '/admin/login'; return }
      const data = await res.json().catch(() => ({ ok: false, error: 'Invalid server response' }))
      if (!res.ok || !data.ok) throw new Error(data.error || `Import failed (${res.status})`)

      const finalStatus = data.action === 'skipped' ? 'skipped' : 'done'
      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? {
                ...q,
                status: finalStatus,
                action: data.action,
                reason: data.reason,
                createdId: data.created?.id,
                createdName: data.created?.name,
                createdSlug: data.created?.slug,
                img: data.img || '',
                timings: data.timings || null,
                editHref: data.editHref,
                readinessScore: data.readinessScore,
                readinessChecks: data.readinessChecks,
                missingRequired: data.missingRequired,
                reviewFlags: data.reviewFlags,
                warnings: data.warnings,
                linkedImagesCount: data.linkedImagesCount,
                expanded: true,
              }
            : q
        )
      )

      if (data.created) {
        const nextHist = pushHistory({
          id: `${Date.now()}-${item.id}`,
          timestamp: new Date().toISOString(),
          contentType: item.contentType,
          name: data.created.name,
          slug: data.created.slug,
          action: data.action,
          readinessScore: data.readinessScore ?? 0,
          editHref: data.editHref,
        })
        setHistory(nextHist)
      }
    } catch (err) {
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'error', error: err?.message || 'Failed', expanded: true } : q))
      )
    }
  }

  const runQueue = async () => {
    const pending = queue.filter((q) => q.status === 'queued' || q.status === 'error')
    if (!pending.length) return
    setRunning(true)
    setPaused(false)
    pausedRef.current = false
    for (const item of pending) {
      if (pausedRef.current) break
      await processItem(item)
    }
    setRunning(false)
  }

  const togglePause = () => {
    const next = !pausedRef.current
    pausedRef.current = next
    setPaused(next)
  }

  const toggleExpand = (id) => setQueue((prev) => prev.map((q) => (q.id === id ? { ...q, expanded: !q.expanded } : q)))
  const removeItem = (id) => setQueue((prev) => prev.filter((q) => q.id !== id))
  const clearDone = () => setQueue((prev) => prev.filter((q) => q.status === 'queued' || q.status === 'running'))

  const saveApiSettings = async (e) => {
    e.preventDefault()
    setSavingKeys(true)
    try {
      const updated = await api('treks/bot-settings', {
        method: 'PUT',
        body: { geminiApiKey, geminiModel, openaiApiKey, unsplashAccessKey, pexelsApiKey },
      })
      setSettings(updated)
      setGeminiApiKey('')
      setOpenaiApiKey('')
      setUnsplashAccessKey('')
      setPexelsApiKey('')
      setShowSettings(false)
      toast('API settings saved')
    } catch (err) {
      toast(err.message, 'error')
    }
    setSavingKeys(false)
  }

  const clearSavedKey = async (field) => {
    setSavingKeys(true)
    try {
      const updated = await api('treks/bot-settings', { method: 'PUT', body: { [field]: '__CLEAR__' } })
      setSettings(updated)
      toast('API key removed')
    } catch (err) {
      toast(err.message, 'error')
    }
    setSavingKeys(false)
  }

  const counts = {
    total: queue.length,
    queued: queue.filter((q) => q.status === 'queued').length,
    done: queue.filter((q) => q.status === 'done').length,
    skipped: queue.filter((q) => q.status === 'skipped').length,
    error: queue.filter((q) => q.status === 'error').length,
  }

  return (
    <>
      <div className="page-head">
        <div>
          <Link href="/admin/treks" className="back"><ArrowLeft size={15} /> Treks</Link>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={22} style={{ color: 'var(--blue)' }} /> AI Trek Importer
          </h1>
          <p className="muted">
            Import PDFs, DOCX itineraries, or trek webpage URLs. Extracts full day-by-day stages, runs a Nepal altitude fact-check, fetches landscape photos into Media Library, and saves as Draft.
          </p>
        </div>
        <div className="head-actions">
          <span className={`badge ${settings.hasGeminiKey ? 'b-published' : 'b-pending'}`}>
            {settings.hasGeminiKey ? `Gemini Ready (${settings.geminiKeyHint || 'configured'})` : settings.hasOpenAiKey ? 'OpenAI Fallback Ready' : 'API Key Needed'}
          </span>
          <button type="button" className="btn small" onClick={() => setShowSettings((s) => !s)}>
            <KeyRound size={14} /> {showSettings ? 'Hide API Settings' : 'API Settings'}
          </button>
        </div>
      </div>

      {showSettings && (
        <form className="card pad-card" style={{ marginBottom: 18 }} onSubmit={saveApiSettings}>
          <div className="card-head">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><KeyRound size={16} /> AI &amp; Stock Photo API Settings</h3>
            <span className="muted small">Saved securely in your database — no need to edit code or .env</span>
          </div>
          <div className="fields">
            <div className="field half">
              <label className="flabel">
                Gemini API Key {settings.hasGeminiKey && <span className="badge b-published" style={{ marginLeft: 6 }}>Saved ({settings.geminiKeyHint})</span>}
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input type="password" value={geminiApiKey} onChange={(e) => setGeminiApiKey(e.target.value)} placeholder={settings.hasGeminiKey ? 'Paste new key to replace…' : 'AIza… (from aistudio.google.com)'} />
                {settings.hasGeminiKey && <button type="button" className="btn small danger-ghost" disabled={savingKeys} onClick={() => clearSavedKey('geminiApiKey')}>Clear</button>}
              </div>
            </div>
            <div className="field half">
              <label className="flabel">Gemini Model</label>
              <select value={geminiModel} onChange={(e) => setGeminiModel(e.target.value)}>
                <option value="gemini-3.8-flash">gemini-3.8-flash (Recommended)</option>
                <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Fast)</option>
                <option value="gemini-2.5-flash">gemini-2.5-flash</option>
              </select>
            </div>
            <div className="field half">
              <label className="flabel">
                OpenAI API Key (optional fallback) {settings.hasOpenAiKey && <span className="badge b-published" style={{ marginLeft: 6 }}>Saved</span>}
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input type="password" value={openaiApiKey} onChange={(e) => setOpenaiApiKey(e.target.value)} placeholder={settings.hasOpenAiKey ? 'Paste new key to replace…' : 'sk-…'} />
                {settings.hasOpenAiKey && <button type="button" className="btn small danger-ghost" disabled={savingKeys} onClick={() => clearSavedKey('openaiApiKey')}>Clear</button>}
              </div>
            </div>
            <div className="field half">
              <label className="flabel">
                Unsplash Access Key (optional) {settings.hasUnsplashKey && <span className="badge b-published" style={{ marginLeft: 6 }}>Saved</span>}
              </label>
              <input type="password" value={unsplashAccessKey} onChange={(e) => setUnsplashAccessKey(e.target.value)} placeholder={settings.hasUnsplashKey ? 'Paste new key to replace…' : 'Optional — Wikimedia Commons works free'} />
            </div>
            <div className="field half">
              <label className="flabel">
                Pexels API Key (optional) {settings.hasPexelsKey && <span className="badge b-published" style={{ marginLeft: 6 }}>Saved</span>}
              </label>
              <input type="password" value={pexelsApiKey} onChange={(e) => setPexelsApiKey(e.target.value)} placeholder={settings.hasPexelsKey ? 'Paste new key to replace…' : 'Optional'} />
            </div>
          </div>
          <div className="form-actions" style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn primary" disabled={savingKeys}><Save size={15} /> {savingKeys ? 'Saving…' : 'Save API Settings'}</button>
            <button type="button" className="btn" onClick={() => setShowSettings(false)}>Close</button>
          </div>
        </form>
      )}

      <div className="bot-grid">
        {/* Left: Controls & Inputs */}
        <div className="bot-col">
          <div className="card pad-card">
            <div className="card-head"><h3>1. Content &amp; Brand Voice</h3></div>
            <div className="bot-type-tabs">
              <button type="button" className={`adm-tab ${contentType === 'trek' ? 'on' : ''}`} onClick={() => setContentType('trek')}>
                <Mountain size={14} /> Trek Draft
              </button>
              <button type="button" className={`adm-tab ${contentType === 'post' ? 'on' : ''}`} onClick={() => setContentType('post')}>
                <BookOpen size={14} /> Blog Post Draft
              </button>
            </div>

            <div className="fields" style={{ marginTop: 14 }}>
              <div className="field">
                <label className="flabel">Writing tone</label>
                <select value={tone} onChange={(e) => setTone(e.target.value)}>
                  {BOT_TONE_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
                <small className="fhelp">{BOT_TONE_PRESETS.find((p) => p.id === tone)?.description}</small>
              </div>

              {tone === 'custom' && (
                <div className="field">
                  <label className="flabel">Custom tone instructions</label>
                  <textarea rows={2} value={customTone} onChange={(e) => setCustomTone(e.target.value)} placeholder="Describe the voice, style, and audience…" />
                </div>
              )}

              <div className="field">
                <label className="flabel">If slug already exists</label>
                <select value={duplicatePolicy} onChange={(e) => setDuplicatePolicy(e.target.value)}>
                  <option value="update_draft">Update existing draft (protect live/published)</option>
                  <option value="skip">Skip duplicates</option>
                  <option value="create_new">Create new copy (-2, -3…)</option>
                </select>
              </div>

              <div className="field">
                <label className="check">
                  <input type="checkbox" checked={autoLinkMedia} onChange={(e) => setAutoLinkMedia(e.target.checked)} />
                  <span>Auto-fetch trek photos into Media Library</span>
                </label>
                <small className="fhelp">Queries Wikimedia Commons (or Unsplash/Pexels if configured) and saves under “Bot Imports”.</small>
              </div>
            </div>
          </div>

          <div className="card pad-card">
            <div className="card-head"><h3>2. Add Documents or URLs</h3></div>
            <div
              className={`bot-drop ${dragOver ? 'drag' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files) }}
              onClick={() => fileInputRef.current?.click()}
            >
              <FileUp size={26} style={{ color: 'var(--blue)' }} />
              <b>Drop PDF or DOCX itineraries here</b>
              <span className="muted small">Up to 15 MB per file · Click to browse</span>
              <input ref={fileInputRef} type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
            </div>

            <div style={{ marginTop: 14 }}>
              <label className="flabel">Or paste webpage URLs (one per line)</label>
              <textarea rows={3} value={urlLines} onChange={(e) => setUrlLines(e.target.value)} placeholder="https://example.com/everest-base-camp-trek" />
              <button type="button" className="btn small" style={{ marginTop: 8 }} onClick={addUrls} disabled={!urlLines.trim()}>Add URL(s) to queue</button>
            </div>
          </div>
        </div>

        {/* Right: Queue & History */}
        <div className="bot-col">
          <div className="card pad-card">
            <div className="card-head">
              <h3>Import Queue ({counts.total})</h3>
              <div className="head-actions">
                {counts.done + counts.skipped + counts.error > 0 && !running && (
                  <button type="button" className="btn small ghost" onClick={clearDone}>Clear finished</button>
                )}
                {running ? (
                  <button type="button" className="btn small" onClick={togglePause}>
                    {paused ? <><Play size={14} /> Resume</> : <><Pause size={14} /> Pause</>}
                  </button>
                ) : (
                  <button type="button" className="btn small primary" disabled={!counts.queued && !counts.error} onClick={runQueue}>
                    <Sparkles size={14} /> Start import ({counts.queued + counts.error})
                  </button>
                )}
              </div>
            </div>

            {!queue.length ? (
              <p className="muted">Queue is empty. Drop a PDF/DOCX or add URLs on the left to begin.</p>
            ) : (
              <div className="bot-queue">
                {queue.map((item) => (
                  <div key={item.id} className={`bot-q-item st-${item.status}`}>
                    <div className="bot-q-head">
                      <button type="button" className="icon-btn" onClick={() => toggleExpand(item.id)} aria-label="Toggle details">
                        {item.expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                      </button>
                      <span className="badge">{item.contentType}</span>
                      <b className="bot-q-label">{item.label}</b>
                      {item.readinessScore !== undefined && (
                        <span className={`badge ${item.readinessScore >= 80 ? 'b-published' : item.readinessScore >= 55 ? 'b-pending' : 'b-rejected'}`}>
                          {item.readinessScore}% ready
                        </span>
                      )}
                      <span className={`badge ${item.status === 'done' ? 'b-published' : item.status === 'error' ? 'b-rejected' : item.status === 'running' ? 'b-booking' : 'b-pending'}`}>
                        {item.status === 'running' ? <><Loader2 size={12} className="spin" /> Processing</> : item.action || item.status}
                      </span>
                      {item.status === 'error' && !running && (
                        <button type="button" className="icon-btn" onClick={() => processItem(item)} title="Retry"><RotateCcw size={14} /></button>
                      )}
                      {item.status !== 'running' && (
                        <button type="button" className="icon-btn danger" onClick={() => removeItem(item)} title="Remove"><Trash2 size={14} /></button>
                      )}
                    </div>

                    {item.expanded && (
                      <div className="bot-q-body">
                        {item.error && <p className="form-error">{item.error}</p>}
                        {item.reason && <p className="muted small">{item.reason}</p>}
                        {item.editHref && (
                          <div className="bot-q-result">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              {item.img && <img src={item.img} alt={item.createdName || ''} className="thumb" />}
                              <div>
                                <b>{item.createdName}</b>
                                <small className="muted" style={{ display: 'block' }}>
                                  /{item.createdSlug} · {item.linkedImagesCount || 0} image(s) linked
                                  {item.timings ? ` · ${(item.timings.totalMs / 1000).toFixed(1)}s (AI: ${(item.timings.llmMs / 1000).toFixed(1)}s · Img: ${(item.timings.imgMs / 1000).toFixed(1)}s)` : ''}
                                </small>
                              </div>
                            </div>
                            <Link className="btn small primary" href={item.editHref}>
                              Open in Editor <ArrowUpRight size={14} />
                            </Link>
                          </div>
                        )}
                        {!!item.reviewFlags?.length && (
                          <div className="bot-flags">
                            <b><AlertTriangle size={13} /> Fact-Check Review Flags</b>
                            <ul>{item.reviewFlags.map((f, idx) => <li key={idx}>{f}</li>)}</ul>
                          </div>
                        )}
                        {!!item.missingRequired?.length && (
                          <p className="muted small"><b>Missing fields:</b> {item.missingRequired.join(', ')}</p>
                        )}
                        {!!item.warnings?.length && (
                          <p className="muted small"><b>Warnings:</b> {item.warnings.join(' · ')}</p>
                        )}
                        {!!item.readinessChecks?.length && (
                          <div className="bot-checks">
                            {item.readinessChecks.map((c) => (
                              <span key={c.label} className={`bot-chk ${c.passed ? 'ok' : ''}`}>
                                {c.passed ? <CheckCircle2 size={12} /> : <ShieldCheck size={12} />} {c.label}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {history.length > 0 && (
            <div className="card pad-card">
              <div className="card-head">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 6 }}><History size={16} /> Recent Imports</h3>
                <button type="button" className="btn small ghost" onClick={() => { window.localStorage.setItem(HISTORY_KEY, '[]'); setHistory([]) }}>Clear</button>
              </div>
              {history.slice(0, 8).map((h) => (
                <Link key={h.id} href={h.editHref} className="mini-row">
                  <div><b>{h.name}</b><small>{h.contentType} · {h.action} · {h.readinessScore}% ready</small></div>
                  <ArrowUpRight size={15} className="muted" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
