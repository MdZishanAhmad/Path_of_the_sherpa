import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, Clock3, Facebook, Link2, Search, Twitter } from 'lucide-react'
import Seo from '../components/Seo.jsx'
import PageHero from '../components/PageHero.jsx'
import Photo from '../components/Photo.jsx'
import Reveal from '../components/Reveal.jsx'
import NewsletterForm from '../components/NewsletterForm.jsx'
import Async from '../components/PageLoader.jsx'
import { useApi } from '../hooks.js'
import { addHeadingIds } from '../utils.js'

const both = (a, b) => ({ loading: a.loading || b.loading, error: a.error || b.error, data: a.data && b.data ? [a.data, b.data] : null })

export function Blog() {
  const s = both(useApi('/page/blog'), useApi('/posts'))
  const [cat, setCat] = useState('All')
  const [q, setQ] = useState('')
  return <Async state={s}>{([page, posts]) => {
    const cats = [...new Set(posts.map((p) => p.category))]
    const list = posts.filter((p) => (cat === 'All' || p.category === cat) && (!q || `${p.title} ${p.excerpt}`.toLowerCase().includes(q.toLowerCase())))
    const [feat, ...rest] = list
    const n = page.data.newsletter
    return (
      <>
        <Seo title={page.seoTitle || page.title} description={page.seoDescription} />
        <PageHero crumbs={[['/', 'Home'], [null, page.title]]} title={page.heroTitle} sub={page.heroSub} image={page.heroImage} />
        <section className="section"><div className="container">
          <div className="filters row-between">
            <div className="chips" role="group" aria-label="Category">{['All', ...cats].map((c) => <button key={c} type="button" className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
            <label className="search"><Search size={16} /><span className="sr">Search articles</span><input type="search" placeholder="Search articles…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          </div>
          {feat ? (<>
            <Reveal><article className="post-feature">
              <Link to={`/blog/${feat.slug}`} className="post-img" aria-label={`Read ${feat.title}`}><Photo img={feat.img} alt={feat.title} /></Link>
              <div className="post-body"><span className="chip region static">{feat.category}</span><h2><Link to={`/blog/${feat.slug}`}>{feat.title}</Link></h2><p>{feat.excerpt}</p>
                <p className="post-meta"><BookOpen size={13} /> {feat.author} · {feat.date} · <Clock3 size={13} /> {feat.readTime} min read</p>
                <Link to={`/blog/${feat.slug}`} className="btn btn-blue">Read article <ArrowRight size={14} /></Link></div>
            </article></Reveal>
            <div className="post-grid">{rest.map((p, i) => (
              <Reveal key={p.slug} delay={(i % 3) * 80}><article className="post-card">
                <Link to={`/blog/${p.slug}`} className="post-img" aria-label={`Read ${p.title}`}><Photo img={p.img} alt={p.title} /><span className="chip region">{p.category}</span></Link>
                <div className="post-body"><p className="post-meta"><BookOpen size={13} /> {p.date} · {p.readTime} min read</p><h3><Link to={`/blog/${p.slug}`}>{p.title}</Link></h3><p>{p.excerpt}</p><Link to={`/blog/${p.slug}`} className="link-arrow">Read article <ArrowUpRight size={15} /></Link></div>
              </article></Reveal>))}</div>
          </>) : <div className="empty"><h3>No articles found</h3><p>Try a different category or search term.</p></div>}
        </div></section>
        <section className="section tint"><div className="container"><NewsletterForm variant="box" title={n.title} text={n.text} /></div></section>
      </>
    )
  }}</Async>
}

function Toc({ heads }) {
  const [active, setActive] = useState(heads[0]?.id)
  useEffect(() => {
    const els = heads.map((h) => document.getElementById(h.id)).filter(Boolean)
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-15% 0px -75% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [heads])
  return <nav className="toc" aria-label="In this article"><h4>In this article</h4>{heads.map((h) => <a key={h.id} href={`#${h.id}`} className={active === h.id ? 'on' : ''}>{h.text}</a>)}</nav>
}

export function BlogPost() {
  const { slug } = useParams()
  const s = both(useApi(`/posts/${slug}`), useApi('/page/blog'))
  const [progress, setProgress] = useState(0)
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    const on = () => { const h = document.documentElement; setProgress(Math.min(100, (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) * 100)) }
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return <Async state={s}>{([{ post: p, posts }, page]) => {
    const { html, heads } = addHeadingIds(p.content)
    const i = posts.findIndex((x) => x.slug === p.slug)
    const newer = posts[i - 1], older = posts[i + 1]
    const related = posts.filter((x) => x.slug !== p.slug).sort((a, b) => (b.category === p.category) - (a.category === p.category)).slice(0, 3)
    const n = page.data.newsletter, side = page.data.sidebarCta
    const url = typeof window !== 'undefined' ? window.location.href : ''
    const copy = async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* ignore */ } }
    return (
      <>
        <Seo title={p.seoTitle || p.title} description={p.seoDescription || p.excerpt} image={p.img} />
        <div className="read-progress" style={{ width: `${progress}%` }} />
        <header className="post-hero">
          <div className="container narrow">
            <nav className="crumbs dark" aria-label="Breadcrumb"><Link to="/">Home</Link><i>/</i><Link to="/blog">Blog</Link><i>/</i><span>{p.category}</span></nav>
            <span className="chip region static">{p.category}</span>
            <h1>{p.title}</h1>
            {p.excerpt && <p className="post-dek">{p.excerpt}</p>}
            <div className="post-by">
              <span className="avatar">{(p.author || 'P')[0]}</span>
              <div><b>{p.author || 'Our team'}</b><small>{p.date} · <Clock3 size={12} /> {p.readTime} min read</small></div>
            </div>
          </div>
          {p.img && <div className="container post-cover"><img src={p.img} alt={p.title} /></div>}
        </header>
        <div className="container article-layout">
          <article className="article">
            <div className="rich article-body" dangerouslySetInnerHTML={{ __html: html }} />
            <div className="article-end">
              <div className="share"><span>Share:</span>
                <button type="button" onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'noopener')} aria-label="Share on Facebook"><Facebook size={16} /></button>
                <button type="button" onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(p.title)}`, '_blank', 'noopener')} aria-label="Share on X"><Twitter size={16} /></button>
                <button type="button" onClick={copy} aria-label="Copy link">{copied ? <Check size={16} /> : <Link2 size={16} />}</button>
              </div>
              <div className="author-box"><span className="avatar lg">{(p.author || 'P')[0]}</span><div><small>Written by</small><b>{p.author || 'Our team'}</b><p>Local trekking experts based in Kathmandu, sharing practical advice for your time in the Himalayas.</p></div></div>
              <div className="post-nav">
                {newer ? <Link to={`/blog/${newer.slug}`}><small><ArrowLeft size={13} /> Newer article</small>{newer.title}</Link> : <span />}
                {older ? <Link to={`/blog/${older.slug}`} className="r"><small>Older article <ArrowRight size={13} /></small>{older.title}</Link> : <span />}
              </div>
            </div>
          </article>
          <aside className="article-side">
            {heads.length > 0 && <div className="side-card"><Toc heads={heads} /></div>}
            <div className="side-card cta-side"><h4>{side.title}</h4><p>{side.text}</p><Link to="/book" className="btn btn-gold block">{side.buttonLabel} <ArrowRight size={14} /></Link></div>
          </aside>
        </div>
        <section className="section tint"><div className="container">
          <div className="sec-head"><div><p className="eyebrow">KEEP READING</p><h2>Related articles</h2></div><Link to="/blog" className="link-arrow">All articles <ArrowRight size={15} /></Link></div>
          <div className="post-grid">{related.map((r) => <article className="post-card" key={r.slug}><Link to={`/blog/${r.slug}`} className="post-img" aria-label={`Read ${r.title}`}><Photo img={r.img} alt={r.title} /></Link><div className="post-body"><p className="post-meta">{r.date} · {r.readTime} min read</p><h3><Link to={`/blog/${r.slug}`}>{r.title}</Link></h3></div></article>)}</div>
          <div style={{ marginTop: 40 }}><NewsletterForm variant="box" title={n.title} text={n.text} /></div>
        </div></section>
      </>
    )
  }}</Async>
}
