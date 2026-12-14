import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import LoginForm from '@/admin/LoginForm'
import { getSession } from '@/lib/auth'
import { getSite } from '@/lib/data'

export default async function LoginPage() {
  if (await getSession()) redirect('/admin')
  const site = await getSite()
  return <Suspense fallback={null}><LoginForm siteName={site.name} logo={site.logo} /></Suspense>
}
