'use client'
import { useEffect, useState } from 'react'
import ResourceEditor from './ResourceEditor'
import { api } from './client'
import { homeHeroEditorSchema } from './schemas'

export default function HomeHeroEditor() {
  const [pageId, setPageId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('pages?all=1')
      .then(({ items }) => {
        const home = items.find((page) => page.slug === 'home')
        if (!home) throw new Error('The built-in Home page could not be found.')
        setPageId(home.id)
      })
      .catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="card"><p className="form-note error">{error}</p></div>
  if (pageId == null) return <p className="muted">Loading homepage hero settings…</p>
  return <ResourceEditor key={pageId} name="pages" id={String(pageId)} schemaOverride={homeHeroEditorSchema} headingOverride="Homepage hero" />
}
