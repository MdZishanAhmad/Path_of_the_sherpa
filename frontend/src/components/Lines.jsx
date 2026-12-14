import { Fragment } from 'react'

// "line one\nline two" → line one<br/>line two (headings edited in the admin)
export default function Lines({ text }) {
  return String(text || '').split('\n').map((p, i) => <Fragment key={i}>{i > 0 && <br />}{p}</Fragment>)
}
