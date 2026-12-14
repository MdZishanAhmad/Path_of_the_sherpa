import { notFound } from 'next/navigation'
import ResourceEditor from '@/admin/ResourceEditor'
import { ADMIN } from '@/admin/config'

export default function EditPage({ params }) {
  const cfg = ADMIN[params.resource]
  if (!cfg || (params.id === 'new' && cfg.noCreate) || (params.id !== 'new' && !/^\d+$/.test(params.id))) notFound()
  return <ResourceEditor key={`${params.resource}-${params.id}`} name={params.resource} id={params.id} />
}
