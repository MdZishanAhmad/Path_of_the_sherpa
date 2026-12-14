import { Send } from 'lucide-react'
import { useSubmit } from '../hooks.js'

// variant "footer" = inline form in the footer band; "box" = card used on the blog pages.
export default function NewsletterForm({ variant = 'footer', title, text, button = 'Subscribe', success = 'Thank you — you are subscribed.' }) {
  const { send, sending, done, error } = useSubmit('/newsletter')
  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const d = Object.fromEntries(new FormData(form))
    if (await send({ email: d.email, _hp_field: d._hp_field })) form.reset()
  }
  const id = `nl-${variant}`
  const field = (
    <>
      <label htmlFor={id} className="sr">Email address</label>
      <input id={id} name="email" type="email" required placeholder="Your email address" autoComplete="email" />
      <input name="_hp_field" className="hp" tabIndex={-1} autoComplete="new-password" aria-hidden="true" />
      <button className={`btn ${variant === 'box' ? 'btn-blue' : 'btn-gold'}`} disabled={sending}>{sending ? 'Sending…' : button} <Send size={14} /></button>
      {done && <p className="form-note" role="status">{success}</p>}
      {error && <p className="form-note error" role="alert">{error}</p>}
    </>
  )
  if (variant === 'box') return <form className="news-box" onSubmit={submit}><div><h3>{title}</h3><p>{text}</p></div>{field}</form>
  return <form onSubmit={submit}>{field}</form>
}
