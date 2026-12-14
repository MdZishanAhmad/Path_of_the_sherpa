import './admin.css'
import { getSite } from '@/lib/data'

export const dynamic = 'force-dynamic'

export async function generateMetadata() {
  const site = await getSite()
  const icon = site.favicon || '/favicon.svg'
  return {
    title: `${site.name || 'Path of the Sherpa'} — Admin`,
    robots: { index: false, follow: false },
    icons: { icon, shortcut: icon, apple: icon },
  }
}

export default function AdminRoot({ children }) {
  return <div className="adm">{children}</div>
}
