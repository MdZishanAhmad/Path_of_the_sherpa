import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import ResourceList from '@/admin/ResourceList'
import { ADMIN } from '@/admin/config'

export default function ListPage({ params }) {
  if (!ADMIN[params.resource]) notFound()
  return (
    <Suspense fallback={<p className="muted">Loading…</p>}>
      <ResourceList key={params.resource} name={params.resource} />
    </Suspense>
  )
}
