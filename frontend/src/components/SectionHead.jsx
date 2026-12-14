import { ArrowRight } from 'lucide-react'
import Reveal from './Reveal.jsx'
import SmartLink from './SmartLink.jsx'
import Lines from './Lines.jsx'

export default function SectionHead({ eyebrow, title, text, to, link, center = false, light = false }) {
  return (
    <Reveal className={`sec-head ${center ? 'center' : ''} ${light ? 'light' : ''}`}>
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2><Lines text={title} /></h2>
        {text && <p className="sec-sub">{text}</p>}
      </div>
      {to && link && <SmartLink to={to} className="link-arrow">{link} <ArrowRight size={15} /></SmartLink>}
    </Reveal>
  )
}
