import AccountForm from '@/admin/AccountForm'
import { getSession } from '@/lib/auth'

export default async function AccountPage() {
  const s = await getSession()
  return <AccountForm user={{ name: s.name, email: s.email }} />
}
