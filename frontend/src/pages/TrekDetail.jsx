import { Link, useParams } from 'react-router-dom'
import { Activity, ArrowRight, Bed, Bus, CalendarDays, Check, Clock, Mail, MapPin, MessageCircle, Mountain, Phone, ShieldCheck, Users, Utensils, X, Footprints, Gauge, Route, Sun, Wallet, FileCheck2, Backpack, HeartPulse, Camera, HelpCircle, Star, Map, LineChart, Sparkles, ListChecks, Info } from 'lucide-react'
import Seo from '../components/Seo.jsx'
import PageHero from '../components/PageHero.jsx'
import Reveal from '../components/Reveal.jsx'
import Stars from '../components/Stars.jsx'
import Accordion from '../components/Accordion.jsx'
import TrekCard from '../components/TrekCard.jsx'
import ReviewCard from '../components/ReviewCard.jsx'
import ReviewForm from '../components/ReviewForm.jsx'
import Photo from '../components/Photo.jsx'
import Rich from '../components/Rich.jsx'
import SubNav from '../components/SubNav.jsx'
import ElevationChart from '../components/ElevationChart.jsx'
import RouteMap from '../components/RouteMap.jsx'
import Lightbox from '../components/Lightbox.jsx'
import SmartLink from '../components/SmartLink.jsx'
import Async from '../components/PageLoader.jsx'
import { useApi } from '../hooks.js'
import { useSite } from '../SiteContext.jsx'
import { diffClass, hasText, money } from '../utils.js'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LEVEL = { Easy: 1, Moderate: 3, Challenging: 4, Strenuous: 5 }

function Section({ id, no, icon: I, title, children, tint = false }) {
  return (
    <section id={id} className={`dsec ${tint ? 'dsec-tint' : ''}`}>
      <header className="dsec-head"><span className="dsec-no">{String(no).padStart(2, '0')}</span><h2>{I && <I size={22} />} {title}</h2></header>
      {children}
    </section>
  )
}

export default function TrekDetail() {
  const { slug } = useParams()
  const state = useApi(`/treks/${slug}`)
  const { site, packing } = useSite()
  return (
    <Async state={state}>{({ trek: t, reviews = [], similar = [], detail, treksList = [], regionGallery = [] }) => {
      const d = detail || {}
      const itinerary = Array.isArray(t.itinerary) ? t.itinerary : []
      const highlights = Array.isArray(t.highlights) ? t.highlights : []
      const whyChoose = Array.isArray(t.whyChoose) ? t.whyChoose : []
      const bestMonths = Array.isArray(t.bestMonths) ? t.bestMonths : []
      const groupPrices = Array.isArray(t.groupPrices) ? t.groupPrices : []
      const includes = Array.isArray(t.includes) ? t.includes : []
      const excludes = Array.isArray(t.excludes) ? t.excludes : []
      const permits = Array.isArray(t.permits) ? t.permits : []
      const trekFaqs = Array.isArray(t.faqs) ? t.faqs : []
      const trekGallery = Array.isArray(t.gallery) ? t.gallery : []

      const own = (mine, shared) => (hasText(mine) ? mine : shared)
      const book = `/book?trek=${t.slug}`
      const waMsg = encodeURIComponent(`Hi! I would like to book the ${t.name} trek (${t.days}, from ${money(t.price)}). Please share availability and details.`)
      const waBookUrl = site.whatsappUrl ? `${site.whatsappUrl}${site.whatsappUrl.includes('?') ? '&' : '?'}text=${waMsg}` : ''
      const alts = itinerary.filter((i) => parseInt(String(i.alt).replace(/\D/g, ''), 10))
      const photos = [...trekGallery.map((g) => ({ img: g.img, caption: g.caption })), ...(trekGallery.length ? [] : regionGallery.map((g) => ({ img: g.img, caption: g.caption })))]
      const month = (m) => bestMonths.some((x) => String(x).slice(0, 3).toLowerCase() === m.toLowerCase())
      const facts = [
        [Clock, 'Duration', t.days], [Mountain, 'Max altitude', t.alt], [Activity, 'Difficulty', t.diff], [Bed, 'Accommodation', t.accommodation], [CalendarDays, 'Best season', t.season],
        [Users, 'Group size', t.groupSize], [MapPin, 'Start / end', t.startEnd], [Utensils, 'Meals', '3 meals a day on trek'], [Bus, 'Transport', t.transport],
      ].filter((f) => f[2])
      const diffCards = [[Gauge, 'Fitness', t.diffFitness], [Footprints, 'Walking', t.diffWalking], [Route, 'Terrain', t.diffTerrain], [Mountain, 'Altitude', t.diffAltitude]].filter((c) => c[2])
      const permitsOn = permits.length > 0 || hasText(own(t.permitsText, d.permitsText))
      const faqs = [...trekFaqs, ...(d.extraFaqs || [])]

      const secs = [
        t.intro && ['introduction', 'Introduction'], ['facts', 'Trip facts'], hasText(t.overview) && ['overview', 'Overview'], highlights.length && ['highlights', 'Highlights'], whyChoose.length && ['why', 'Why this trek'],
        itinerary.length && ['itinerary', 'Itinerary'], (t.routeMap || itinerary.length > 1) && ['route-map', 'Route map'], alts.length > 1 && ['elevation', 'Elevation'], ['difficulty', 'Difficulty'], ['best-time', 'Best time'],
        ['cost', 'Cost'], ['inclusions', 'Includes'], hasText(own(t.accommodationText, d.accommodationText)) && ['accommodation', 'Accommodation'], hasText(own(t.foodText, d.foodText)) && ['food', 'Food'],
        hasText(own(t.transportText, d.transportText)) && ['transport', 'Transport'], permitsOn && ['permits', 'Permits'], ['packing', 'Packing'], hasText(own(t.altitudeText, d.altitudeText)) && ['altitude', 'Altitude sickness'],
        hasText(own(t.safetyText, d.safetyText)) && ['safety', 'Safety'], faqs.length && ['faqs', 'FAQs'], ['reviews', 'Reviews'], photos.length && ['gallery', 'Gallery'],
      ].filter(Boolean)
      let n = 0
      const no = () => ++n

      return (
        <>
          <Seo title={t.seoTitle || `${t.name} Trek`} description={t.seoDescription || `${t.name} trek: ${t.tagline} ${t.days}, up to ${t.alt}. From ${money(t.price)} per person.`} image={t.img} />
          <PageHero image={t.img} tall className="trek-hero" crumbs={[['/', 'Home'], ['/treks', 'Treks'], t.region && [`/regions/${t.region.toLowerCase()}`, t.region], [null, t.name]].filter(Boolean)} title={t.name} sub={t.tagline}>
            <div className="hero-meta">
              {t.count > 0 && <a href="#reviews" className="hero-rating"><Stars value={t.avg} size={15} /> <b>{t.avg.toFixed(1)}</b> <span>({t.count} reviews)</span></a>}
              <span className={`chip diff static ${diffClass(t.diff)}`}>{t.diff}</span>
              {t.activity && <span className="chip region static">{t.activity}</span>}
            </div>
            <div className="facts">
              <span><Clock size={20} /><b>{t.days}</b>Duration</span><span><Mountain size={20} /><b>{t.alt}</b>Max altitude</span>
              <span><Activity size={20} /><b>{t.diff}</b>Difficulty</span><span><CalendarDays size={20} /><b>{t.season}</b>Best season</span>
            </div>
          </PageHero>

          <SubNav sections={secs} />

          <div className="container detail">
            <div className="detail-main">
              {t.intro && (
                <section id="introduction" className="dsec intro-sec">
                  <p className="intro-lede">{t.intro}</p>
                </section>
              )}

              <Section id="facts" no={no()} icon={Info} title="Trip facts">
                <dl className="glance">{facts.map(([I, k, v]) => <div key={k}><I size={18} /><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              </Section>

              {hasText(t.overview) && <Section id="overview" no={no()} icon={Map} title={`${t.name} overview`}><Rich html={t.overview} className="rich-lede" /></Section>}

              {highlights.length > 0 && (
                <Section id="highlights" no={no()} icon={Sparkles} title="Trek highlights">
                  <ul className="highlights">{highlights.map((h) => <li key={h}><Check size={16} /> {h}</li>)}</ul>
                </Section>
              )}

              {whyChoose.length > 0 && (
                <Section id="why" no={no()} icon={Star} title={d.whyHeading || 'Why choose this trek?'}>
                  <div className="why-grid-d">{whyChoose.map((w, i) => <div key={w.title} className="why-d"><span>{i + 1}</span><div><h3>{w.title}</h3><p>{w.text}</p></div></div>)}</div>
                </Section>
              )}

              {itinerary.length > 0 && (
                <Section id="itinerary" no={no()} icon={ListChecks} title="Day-by-day itinerary">
                  <p className="muted">{d.itineraryNote}</p>
                  <Accordion multiple controls defaultOpen={[0]} items={itinerary.map((it, i) => ({ key: i, meta: `Day ${it.day}`, head: <>{it.title}{it.alt && <small className="alt-tag"><Mountain size={12} /> {it.alt}</small>}</>, body: <p>{it.desc}</p> }))} />
                </Section>
              )}

              {(t.routeMap || itinerary.length > 1) && (
                <Section id="route-map" no={no()} icon={Route} title="Route map">
                  {t.routeMap ? <figure className="map-fig"><img src={t.routeMap} alt={`Route map of ${t.name}`} loading="lazy" />{t.routeMapNote && <figcaption>{t.routeMapNote}</figcaption>}</figure> : <RouteMap itinerary={itinerary} name={t.name} />}
                </Section>
              )}

              {alts.length > 1 && <Section id="elevation" no={no()} icon={LineChart} title="Elevation profile"><ElevationChart itinerary={itinerary} /><p className="muted small">Altitude at the end of each day. Climb high, sleep low — rest days are built into the schedule.</p></Section>}

              <Section id="difficulty" no={no()} icon={Gauge} title="How difficult is it?">
                <div className="meter" aria-label={`Difficulty: ${t.diff}`}><span>{t.diff}</span><div>{[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= (LEVEL[t.diff] || 3) ? 'on' : ''} />)}</div></div>
                {diffCards.length > 0 && <div className="diff-cards">{diffCards.map(([I, k, v]) => <div key={k}><I size={20} /><small>{k}</small><b>{v}</b></div>)}</div>}
                <Rich html={t.difficultyText} />
              </Section>

              <Section id="best-time" no={no()} icon={Sun} title="Best time to trek">
                <div className="months">{MONTHS.map((m) => <span key={m} className={month(m) ? 'on' : ''}>{m}</span>)}</div>
                <p className="muted small months-key"><i /> Recommended months</p>
                <Rich html={own(t.bestTime, d.bestTimeText)} />
              </Section>

              <Section id="cost" no={no()} icon={Wallet} title="Cost">
                <div className="price-table">
                  {groupPrices.map((g) => <div key={g.size}><span>{g.size}</span><b>{money(g.price)}</b><small>per person</small></div>)}
                  <div className="private"><span>Private trek</span><b>{t.privatePrice > 0 ? money(t.privatePrice) : 'On request'}</b><small>{t.privatePrice > 0 ? 'per person' : 'tailored quote'}</small></div>
                </div>
                <p className="muted">{t.costNote} {d.priceNote} <Link to={book} className="inline-link">Ask for an exact quote</Link>.</p>
              </Section>

              <Section id="inclusions" no={no()} icon={ListChecks} title="Cost includes / excludes">
                <div className="inex">
                  <div className="inex-card in"><h3><Check size={18} /> Price includes</h3><ul>{includes.map((i) => <li key={i}><Check size={15} /> {i}</li>)}</ul></div>
                  <div className="inex-card out"><h3><X size={18} /> Not included</h3><ul>{excludes.map((i) => <li key={i}><X size={15} /> {i}</li>)}</ul></div>
                </div>
              </Section>

              {hasText(own(t.accommodationText, d.accommodationText)) && <Section id="accommodation" no={no()} icon={Bed} title="Accommodation"><Rich html={own(t.accommodationText, d.accommodationText)} /></Section>}
              {hasText(own(t.foodText, d.foodText)) && <Section id="food" no={no()} icon={Utensils} title="Food and meals"><Rich html={own(t.foodText, d.foodText)} /></Section>}
              {hasText(own(t.transportText, d.transportText)) && <Section id="transport" no={no()} icon={Bus} title="Transportation"><Rich html={own(t.transportText, d.transportText)} /></Section>}

              {permitsOn && (
                <Section id="permits" no={no()} icon={FileCheck2} title="Permits & fees">
                  {permits.length > 0 && <div className="table-wrap"><table className="compare"><thead><tr><th>Permit</th><th>Fee</th></tr></thead><tbody>{permits.map((p) => <tr key={p.name}><td>{p.name}{p.note && <small className="muted"> — {p.note}</small>}</td><td>{p.fee || '—'}</td></tr>)}</tbody></table></div>}
                  <Rich html={own(t.permitsText, d.permitsText)} />
                </Section>
              )}

              <Section id="packing" no={no()} icon={Backpack} title="What to pack">
                {hasText(t.packingText) ? <Rich html={t.packingText} /> : <div className="pack">{packing.map((g) => <div key={g.title}><h3>{g.title}</h3><ul>{g.items.map((i) => <li key={i}><Check size={14} /> {i}</li>)}</ul></div>)}</div>}
              </Section>

              {hasText(own(t.altitudeText, d.altitudeText)) && <Section id="altitude" no={no()} icon={HeartPulse} title="Altitude sickness"><Rich html={own(t.altitudeText, d.altitudeText)} />{d.safetyLinkLabel && <SmartLink to={d.safetyLinkUrl} className="link-arrow">{d.safetyLinkLabel} <ArrowRight size={15} /></SmartLink>}</Section>}
              {hasText(own(t.safetyText, d.safetyText)) && <Section id="safety" no={no()} icon={ShieldCheck} title="Safety"><Rich html={own(t.safetyText, d.safetyText)} /></Section>}

              {faqs.length > 0 && <Section id="faqs" no={no()} icon={HelpCircle} title="Frequently asked questions"><Accordion items={faqs.map((f, i) => ({ key: i, head: f.q, body: <p>{f.a}</p> }))} /></Section>}

              <Section id="reviews" no={no()} icon={Star} title="Guest reviews">
                {t.count > 0 ? (<>
                  <div className="rating-line"><b>{t.avg.toFixed(1)}</b><div><Stars value={t.avg} size={18} /><span>{t.count} {t.count === 1 ? 'review' : 'reviews'}</span></div></div>
                  <div className="review-list">{reviews.map((r) => <ReviewCard key={r.id} r={r} showTrek={false} />)}</div>
                </>) : <p className="muted">No reviews yet — be the first to share your experience.</p>}
                <ReviewForm treks={treksList} trek={t.slug} />
              </Section>

              {photos.length > 0 && <Section id="gallery" no={no()} icon={Camera} title="Trek gallery"><Lightbox items={photos} className="trek-gallery" /></Section>}
            </div>

            <aside className="book">
              <div className="book-card">
                <Photo img={t.img} alt={`${t.name} trek`} className="book-img" />
                <div className="book-body">
                  <small>From</small><strong>{money(t.price)}</strong><small>per person · {t.days}</small>
                  <Link to={book} className="btn btn-gold block">Book this trek <ArrowRight size={14} /></Link>
                  {waBookUrl && <a href={waBookUrl} target="_blank" rel="noreferrer" className="btn btn-whatsapp block"><MessageCircle size={15} /> Book with WhatsApp</a>}
                  <Link to="/contact" className="btn btn-outline block">Ask a question</Link>
                  <ul className="book-list">{(d.bookPerks || []).map((p) => <li key={p}><Check size={14} /> {p}</li>)}</ul>
                  <div className="book-contact">
                    <a href={site.phoneHref}><Phone size={15} /> {site.contact.phone}</a>
                    {waBookUrl && <a href={waBookUrl} target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp</a>}
                    <a href={`mailto:${site.contact.email}`}><Mail size={15} /> Email us</a>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          <section className="section tint">
            <div className="container">
              <Reveal className="sec-head"><div><p className="eyebrow">YOU MAY ALSO LIKE</p><h2>Similar treks</h2></div><Link to="/treks" className="link-arrow">All treks <ArrowRight size={15} /></Link></Reveal>
              <div className="trek-grid">{similar.map((s) => <TrekCard key={s.slug} t={s} />)}</div>
            </div>
          </section>
          <div className="mobile-book">
            <div><small>From</small><b>{money(t.price)}</b></div>
            <div className="mobile-book-actions">
              {waBookUrl && <a href={waBookUrl} target="_blank" rel="noreferrer" className="btn btn-whatsapp" aria-label="Book with WhatsApp"><MessageCircle size={16} /></a>}
              <Link to={book} className="btn btn-gold">Book this trek</Link>
            </div>
          </div>
        </>
      )
    }}</Async>
  )
}
