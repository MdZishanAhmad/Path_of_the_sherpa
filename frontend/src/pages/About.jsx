import { ArrowRight, Check } from 'lucide-react'
import Seo from '../components/Seo.jsx'
import PageHero from '../components/PageHero.jsx'
import Reveal from '../components/Reveal.jsx'
import Counter from '../components/Counter.jsx'
import SectionHead from '../components/SectionHead.jsx'
import TeamCard from '../components/TeamCard.jsx'
import CtaBand from '../components/CtaBand.jsx'
import AboutCollage from '../components/AboutCollage.jsx'
import Rich from '../components/Rich.jsx'
import Lines from '../components/Lines.jsx'
import Icon from '../components/Icon.jsx'
import SmartLink from '../components/SmartLink.jsx'
import Async from '../components/PageLoader.jsx'
import { useApi } from '../hooks.js'
import { useSite } from '../SiteContext.jsx'

const both = (a, b) => ({ loading: a.loading || b.loading, error: a.error || b.error, data: a.data && b.data ? [a.data, b.data] : null })

export function About() {
  const { stats } = useSite()
  const s = both(useApi('/page/about'), useApi('/team'))
  return <Async state={s}>{([page, team]) => {
    const d = page.data
    return (
      <>
        <Seo title={page.seoTitle || page.title} description={page.seoDescription} />
        <PageHero crumbs={[['/', 'Home'], [null, page.title]]} title={page.heroTitle} sub={page.heroSub} image={page.heroImage} />
        <section className="section"><div className="container split">
          <AboutCollage d={d.story} />
          <Reveal delay={100} className="split-text">
            <p className="eyebrow">{d.story.eyebrow}</p><h2><Lines text={d.story.title} /></h2><Rich html={d.story.body} />
            <ul className="ticks">{d.story.ticks.map((p) => <li key={p}><Check size={16} /> {p}</li>)}</ul>
            {d.story.buttonLabel && <SmartLink to={d.story.buttonUrl} className="btn btn-dark">{d.story.buttonLabel} <ArrowRight size={14} /></SmartLink>}
          </Reveal>
        </div></section>
        {stats.length > 0 && <section className="stat-strip"><div className="container stat-grid">{stats.map((x) => <Reveal key={x.label} className="stat"><b><Counter n={Number(x.n)} suffix={x.suffix || ''} decimals={Number(x.decimals) || 0} /></b><span>{x.label}</span></Reveal>)}</div></section>}
        <section className="section tint"><div className="container">
          <SectionHead center eyebrow={d.values.eyebrow} title={d.values.title} text={d.values.text} />
          <div className="values">{d.values.items.map((v, i) => <Reveal key={v.title} delay={i * 80} className="value"><span className="why-icon dark"><Icon name={v.icon} size={24} strokeWidth={1.6} /></span><h3>{v.title}</h3><p>{v.text}</p></Reveal>)}</div>
        </div></section>
        {team.length > 0 && <section className="section"><div className="container">
          <SectionHead eyebrow={d.team.eyebrow} title={d.team.title} text={d.team.text} to="/team" link={d.team.linkLabel} />
          <div className="team-grid">{team.slice(0, 3).map((m, i) => <Reveal key={m.slug} delay={i * 80}><TeamCard m={m} index={i} /></Reveal>)}</div>
        </div></section>}
        <section className="section tint"><div className="container steps-compact">
          <SectionHead center eyebrow={d.steps.eyebrow} title={d.steps.title} />
          <ol className="timeline">{d.steps.items.map((x, i) => <Reveal as="li" key={x.title} delay={i * 70}><span>{i + 1}</span><div><b>{x.title}</b><p>{x.text}</p></div></Reveal>)}</ol>
        </div></section>
        <CtaBand title={d.cta.title} sub={d.cta.sub} />
      </>
    )
  }}</Async>
}

export function Team() {
  const s = both(useApi('/page/team'), useApi('/team'))
  return <Async state={s}>{([page, team]) => {
    const d = page.data
    return (
      <>
        <Seo title={page.seoTitle || page.title} description={page.seoDescription} />
        <PageHero crumbs={[['/', 'Home'], ['/about', 'About'], [null, page.title]]} title={page.heroTitle} sub={page.heroSub} image={page.heroImage} />
        <section className="section"><div className="container">
          {d.pillars.length > 0 && <div className="pillars">{d.pillars.map((p, i) => <Reveal key={p.title} delay={i * 80}><Icon name={p.icon} size={22} /><div><b>{p.title}</b><span>{p.text}</span></div></Reveal>)}</div>}
          <div className="team-grid">{team.map((m, i) => <Reveal key={m.slug} delay={(i % 3) * 80}><TeamCard m={m} index={i} /></Reveal>)}</div>
          <Reveal className="join-card"><div><h3>{d.join.title}</h3><p>{d.join.text}</p></div><SmartLink to={d.join.buttonUrl} className="btn btn-dark">{d.join.buttonLabel} <ArrowRight size={14} /></SmartLink></Reveal>
        </div></section>
        <CtaBand title={d.cta.title} sub={d.cta.sub} />
      </>
    )
  }}</Async>
}
