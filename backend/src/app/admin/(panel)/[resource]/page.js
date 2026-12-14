import { notFound } from 'next/navigation'
import ResourceList from '@/admin/ResourceList'
import { ADMIN } from '@/admin/config'

export default function ListPage({ params }) {
  if (!ADMIN[params.resource]) notFound()
  return <ResourceList key={params.resource} name={params.resource} />
}
