import { redirect } from 'next/navigation'
import AdminShell from '@/admin/AdminShell'
import { getSession } from '@/lib/auth'
import { getSite } from '@/lib/data'

export default async function PanelLayout({ children }) {
  const session = await getSession()
  if (!session) redirect('/admin/login')
  const site = await getSite()
  return <AdminShell user={{ email: session.email, name: session.name }} siteName={site.name} logo={site.logo}>{children}</AdminShell>
}
