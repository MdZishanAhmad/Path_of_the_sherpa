import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import AdminShell from '@/admin/AdminShell'
import { getSession } from '@/lib/auth'
import { getSite } from '@/lib/data'

export default async function PanelLayout({ children }) {
  const session = await getSession()
  if (!session) redirect('/admin/login')
  const site = await getSite()
  return (
    <Suspense fallback={<p className="muted pad">Loading…</p>}>
      <AdminShell user={{ email: session.email, name: session.name }} siteName={site.name} logo={site.logo}>{children}</AdminShell>
    </Suspense>
  )
}
