'use client'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import {
  BookOpen, Compass, MapPinned, Footprints, ExternalLink, FileText, HelpCircle, Image as ImageIcon, Inbox, LayoutDashboard, ListTree, LogOut, Mail, Menu as MenuIcon, MessageSquareQuote, Mountain, Package, Settings, SlidersHorizontal, Sparkles, User, Users, X, BarChart3, Images, FolderTree, PanelsTopLeft,
} from 'lucide-react'
import { ToastProvider, frontUrl } from './client'

const nav = [
  ['', [['/admin', 'Dashboard', LayoutDashboard]]],
  ['Content', [
    ['/admin/homepage-hero', 'Homepage hero', PanelsTopLeft],
    ['/admin/pages', 'Pages', FileText], ['/admin/treks', 'Treks', Mountain], ['/admin/treks/import', 'AI Trek Importer', Sparkles], ['/admin/regions', 'Regions', MapPinned], ['/admin/activities', 'Activities', Footprints], ['/admin/posts', 'Blog posts', BookOpen], ['/admin/team', 'Team & guides', Users],
    ['/admin/reviews', 'Reviews', MessageSquareQuote], ['/admin/faqs', 'FAQs', HelpCircle], ['/admin/faq-groups', 'FAQ groups', FolderTree], ['/admin/gallery', 'Gallery', Images],
  ]],
  ['Website', [
    ['/admin/menus', 'Navigation & footer', ListTree], ['/admin/settings/site', 'Site settings', Settings], ['/admin/settings/lists', 'Lists & categories', SlidersHorizontal],
    ['/admin/settings/stats', 'Statistics', BarChart3], ['/admin/settings/packing', 'Packing list', Package], ['/admin/media', 'Media library', ImageIcon],
  ]],
  ['Inbox', [
    ['/admin/enquiries', 'All enquiries', Inbox],
    ['/admin/enquiries?type=booking', 'Trek bookings', Mountain],
    ['/admin/enquiries?type=contact', 'Contact messages', Mail],
    ['/admin/subscribers', 'Subscribers', Users],
  ]],
  ['Account', [['/admin/account', 'My account', User]]],
]

export default function AdminShell({ user, siteName, logo, children }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const currentType = searchParams.get('type') || ''
  const active = (href) => {
    const [base, qs] = href.split('?')
    if (qs) return pathname === base && new URLSearchParams(qs).get('type') === currentType
    if (base === '/admin/enquiries' && currentType) return false
    if (base === '/admin/treks' && pathname === '/admin/treks/import') return false
    return base === '/admin' ? pathname === '/admin' : pathname === base || pathname.startsWith(`${base}/`)
  }
  const logout = async () => { await fetch('/api/auth/logout', { method: 'POST' }); router.push('/admin/login'); router.refresh() }
  return (
    <ToastProvider>
      <div className={`adm-shell ${open ? 'nav-open' : ''}`}>
        <aside className="adm-side">
          <div className="adm-brand">
            {logo?.image ? <img src={logo.image} alt={siteName} className="adm-brand-logo" /> : <Compass size={20} />}
            <span>{siteName}<small>Admin</small></span>
            <button type="button" className="icon-btn only-mobile" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
          </div>
          <nav onClick={() => setOpen(false)}>
            {nav.map(([group, links]) => (
              <div key={group || 'top'}>
                {group && <h6>{group}</h6>}
                {links.map(([href, label, Icon]) => <Link key={href} href={href} className={active(href) ? 'on' : ''}><Icon size={17} /> {label}</Link>)}
              </div>
            ))}
          </nav>
          <div className="adm-foot">
            <a href={frontUrl('/')} target="_blank" rel="noreferrer"><ExternalLink size={15} /> View website</a>
            <button type="button" onClick={logout}><LogOut size={15} /> Log out</button>
            <small>{user?.email}</small>
          </div>
        </aside>
        <div className="adm-main">
          <header className="adm-top"><button type="button" className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu"><MenuIcon size={20} /></button><b>{siteName} admin</b></header>
          <div className="adm-content">{children}</div>
        </div>
        {open && <div className="adm-scrim" onClick={() => setOpen(false)} />}
      </div>
    </ToastProvider>
  )
}
