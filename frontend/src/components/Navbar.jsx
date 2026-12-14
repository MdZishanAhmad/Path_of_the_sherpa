import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, ChevronDown, ChevronRight, Facebook, Instagram, Linkedin, Mail, Menu, MessageCircle, Phone, Twitter, X, Youtube } from 'lucide-react'
import Logo from './Logo.jsx'
import SmartLink from './SmartLink.jsx'
import { useSite } from '../SiteContext.jsx'
import { money } from '../utils.js'

const social = { Facebook, Instagram, YouTube: Youtube, X: Twitter, LinkedIn: Linkedin }
const isOn = (pathname, url) => {
  if (!url || url.startsWith('#')) return false
  const clean = url.split('#')[0].split('?')[0]
  return clean === '/' ? pathname === '/' : pathname === clean || pathname.startsWith(`${clean}/`)
}
const hasPanel = (it) => !!it.mega || it.children.length > 0
const itemActive = (path, it) => isOn(path, it.url) || it.children.some((c) => isOn(path, c.url)) || !!it.mega?.groups.some((g) => isOn(path, g.url) || g.items.some((t) => isOn(path, t.url)))

// ---- desktop mega panel: groups (regions / activities) on the left, their treks on the right ----
function Mega({ it, go }) {
  const [idx, setIdx] = useState(0)
  const groups = it.mega.groups
  const g = groups[Math.min(idx, groups.length - 1)]
  if (!g) return null
  return (
    <div className="mega" role="region" aria-label={`${it.label} menu`}>
      <div className="container mega-in">
        <ul className="mega-tabs">
          {groups.map((x, i) => (
            <li key={x.url}>
              <Link to={x.url} className={i === idx ? 'on' : ''} onMouseEnter={() => setIdx(i)} onFocus={() => setIdx(i)} onClick={go}>
                <span><b>{x.label}</b><small>{x.meta || `${x.items.length} ${x.items.length === 1 ? 'trek' : 'treks'}`}</small></span><ChevronRight size={16} />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mega-main">
          <div className="mega-head">
            <div><b>{g.label}</b>{g.summary && <p>{g.summary}</p>}</div>
            <Link to={g.url} className="mega-explore" onClick={go}>Explore {g.label} <ArrowRight size={14} /></Link>
          </div>
          {g.items.length > 0 ? (
            <div className="mega-grid">
              {g.items.slice(0, 6).map((t) => (
                <Link key={t.url} to={t.url} className="mega-trek" onClick={go}>
                  {t.img && <img src={t.img} alt="" loading="lazy" />}
                  <span><b>{t.label}</b><small>{t.description}</small>{t.price > 0 && <em>From {money(t.price)}</em>}</span>
                </Link>
              ))}
            </div>
          ) : (
            <Link to={g.url} className="mega-feature" onClick={go}>{g.img && <img src={g.img} alt="" loading="lazy" />}<span>Discover {g.label}</span></Link>
          )}
          <div className="mega-foot">
            <Link to={it.mega.all.url} onClick={go}>{it.mega.all.label} <ArrowRight size={14} /></Link>
            {it.children.map((c) => <SmartLink key={c.id} to={c.url} newTab={c.newTab} onClick={go}>{c.label}</SmartLink>)}
          </div>
        </div>
        {g.img && <Link to={g.url} className="mega-promo" onClick={go} style={{ backgroundImage: `url("${g.img}")` }}><span><small>{it.label.toUpperCase()}</small><b>{g.label}</b></span></Link>}
      </div>
    </div>
  )
}

function Simple({ it, go }) {
  return (
    <div className="sd">
      {it.children.map((c) => (
        <SmartLink key={c.id} to={c.url} newTab={c.newTab} className="sd-item" onClick={go}>
          <span><b>{c.label}</b>{c.description && <small>{c.description}</small>}</span><ArrowRight size={15} />
        </SmartLink>
      ))}
    </div>
  )
}

export default function Navbar() {
  const { site, menus } = useSite()
  const { pathname } = useLocation()
  const [openId, setOpenId] = useState(null)
  const [drawer, setDrawer] = useState(false)
  const [mob, setMob] = useState({})
  const [scrolled, setScrolled] = useState(false)
  const timer = useRef(null)
  const ref = useRef(null)
  const { contact, topbar, headerCta, logo, name } = site

  const close = () => { setOpenId(null); setDrawer(false) }
  useEffect(() => { close(); setMob({}) }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    const esc = (e) => { if (e.key === 'Escape') close() }
    const out = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpenId(null) }
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('keydown', esc); document.addEventListener('pointerdown', out)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('keydown', esc); document.removeEventListener('pointerdown', out) }
  }, [])
  useEffect(() => { document.body.style.overflow = drawer ? 'hidden' : '' }, [drawer])

  const enter = (id) => (e) => { if (e.pointerType === 'mouse') { clearTimeout(timer.current); setOpenId(id) } }
  const leave = (e) => { if (e.pointerType === 'mouse') { clearTimeout(timer.current); timer.current = setTimeout(() => setOpenId(null), 160) } }
  const tog = (k) => setMob((m) => ({ ...m, [k]: !m[k] }))
  const solid = pathname !== '/'

  return (
    <header className={`site-header ${scrolled ? 'scrolled' : ''} ${solid ? 'solid' : ''} ${drawer || openId ? 'is-open' : ''}`} ref={ref}>
      {topbar.show && (
        <div className="topbar"><div className="container topbar-in">
          <span>{topbar.text}</span>
          <div>
            <a href={site.phoneHref}><Phone size={13} /> {contact.phone}</a>
            <a href={`mailto:${contact.email}`}><Mail size={13} /> {contact.email}</a>
            <a href={site.whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={13} /> WhatsApp</a>
          </div>
        </div></div>
      )}
      <div className="container nav-in">
        <Logo logo={logo} name={name} variant={solid || scrolled ? 'dark' : 'light'} onClick={close} />
        <nav className="nv" aria-label="Main">
          {menus.header.map((it) => {
            const active = itemActive(pathname, it) ? 'active' : ''
            if (!hasPanel(it)) return <SmartLink key={it.id} to={it.url} newTab={it.newTab} className={`nv-link ${active}`}>{it.label}</SmartLink>
            const show = openId === it.id
            return (
              <div key={it.id} className={`nv-item ${it.mega ? 'is-mega' : 'is-simple'} ${show ? 'show' : ''}`} onPointerEnter={enter(it.id)} onPointerLeave={leave}>
                <button type="button" className={`nv-link ${active}`} aria-expanded={show} aria-haspopup="true" onClick={() => setOpenId(show ? null : it.id)}>{it.label} <ChevronDown size={14} /></button>
                <div className="nv-panel">{it.mega ? <Mega it={it} go={close} /> : <Simple it={it} go={close} />}</div>
              </div>
            )
          })}
        </nav>
        <div className="nv-end">
          {headerCta?.label && <SmartLink to={headerCta.url} className="btn btn-gold nav-cta">{headerCta.label} <ArrowRight size={14} /></SmartLink>}
          <button type="button" className="burger" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}><Menu size={24} /></button>
        </div>
      </div>

      {/* ---- mobile / tablet drawer ---- */}
      <div className={`mscrim ${drawer ? 'show' : ''}`} onClick={() => setDrawer(false)} />
      <aside className={`mdrawer ${drawer ? 'open' : ''}`} aria-hidden={!drawer} aria-label="Menu">
        <div className="md-top"><Logo logo={logo} name={name} onClick={close} /><button type="button" className="md-close" aria-label="Close menu" onClick={() => setDrawer(false)}><X size={22} /></button></div>
        <div className="md-scroll">
          {menus.header.map((it) => {
            const active = itemActive(pathname, it) ? 'active' : ''
            if (!hasPanel(it)) return <SmartLink key={it.id} to={it.url} newTab={it.newTab} className={`md-link ${active}`} onClick={close}>{it.label}</SmartLink>
            const k = `i${it.id}`
            return (
              <div key={it.id} className="md-group">
                <button type="button" className={`md-link ${active}`} aria-expanded={!!mob[k]} onClick={() => tog(k)}>{it.label}<ChevronDown size={18} className={mob[k] ? 'rot' : ''} /></button>
                {mob[k] && (
                  <div className="md-sub">
                    {it.mega ? it.mega.groups.map((g) => {
                      const gk = `g${it.id}-${g.url}`
                      return (
                        <div key={g.url} className="md-sub-group">
                          <div className="md-row">
                            <Link to={g.url} onClick={close}>{g.label}</Link>
                            {g.items.length > 0 && <button type="button" aria-label={`Show ${g.label} treks`} aria-expanded={!!mob[gk]} onClick={() => tog(gk)}><ChevronDown size={16} className={mob[gk] ? 'rot' : ''} /></button>}
                          </div>
                          {mob[gk] && <div className="md-treks">{g.items.map((t) => <Link key={t.url} to={t.url} onClick={close}><b>{t.label}</b><small>{t.description}</small></Link>)}</div>}
                        </div>
                      )
                    }) : null}
                    {it.children.map((c) => <SmartLink key={c.id} to={c.url} newTab={c.newTab} className="md-plain" onClick={close}>{c.label}{c.description && <small>{c.description}</small>}</SmartLink>)}
                    {it.mega && <Link to={it.mega.all.url} className="md-all" onClick={close}>{it.mega.all.label} <ArrowRight size={14} /></Link>}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <div className="md-bottom">
          {headerCta?.label && <SmartLink to={headerCta.url} className="btn btn-gold block" onClick={close}>{headerCta.label} <ArrowRight size={15} /></SmartLink>}
          <div className="md-contact">
            <a href={site.phoneHref}><Phone size={16} /> Call</a>
            <a href={site.whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp</a>
            <a href={`mailto:${contact.email}`}><Mail size={16} /> Email</a>
          </div>
          <div className="md-social">{site.socials.filter((s) => s.url && social[s.name]).map((s) => { const I = social[s.name]; return <a key={s.name} href={s.url} target="_blank" rel="noreferrer" aria-label={s.name}><I size={18} /></a> })}</div>
        </div>
      </aside>
    </header>
  )
}
