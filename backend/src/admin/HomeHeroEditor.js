'use client'
import { useEffect, useState } from 'react'
import ResourceEditor from './ResourceEditor'
import { api } from './client'
import { homeHeroEditorSchema } from './schemas'

export default function HomeHeroEditor() {
  const [pageId, setPageId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    api('pages?all=1', { signal: controller.signal })
      .then(({ items }) => {
        if (controller.signal.aborted) return
        const home = items.find((page) => page.slug === 'home')
        if (!home) throw new Error('The built-in Home page could not be found.')
        setPageId(home.id)
      })
      .catch((e) => {
        if (e?.name === 'AbortError' || controller.signal.aborted) return
        setError(e.message)
      })
    return () => controller.abort()
  }, [])

  if (error) return <div className="error-banner" role="alert"><span>{error}</span></div>
  if (pageId == null) return <p className="muted">Loading homepage hero settings…</p>
  return <ResourceEditor key={pageId} name="pages" id={String(pageId)} schemaOverride={homeHeroEditorSchema} headingOverride="Homepage hero" />
}
