import { useState } from 'react'
import { Star } from 'lucide-react'
import { useSubmit } from '../hooks.js'

export default function ReviewForm({ treks, trek = '', title = 'Share your experience', text = 'Trekked with us? Tell future guests what it was really like.', success }) {
  const [rating, setRating] = useState(5)
  const [hover, setHover] = useState(0)
  const { send, sending, done, error } = useSubmit('/reviews')
  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    if (await send({ ...Object.fromEntries(new FormData(form)), rating })) { form.reset(); setRating(5) }
  }
  return (
    <form className="form-card review-form" onSubmit={submit}>
      <h3>{title}</h3><p className="muted">{text}</p>
      <div className="fgrid">
        <label>Your name<input name="name" required maxLength={60} placeholder="e.g. Anna K." /></label>
        <label>Country<input name="country" maxLength={40} placeholder="e.g. Norway" /></label>
      </div>
      <label>Trek<select name="trek" defaultValue={trek || treks[0]?.slug || ''} required>{treks.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}</select></label>
      <div className="rate-input" role="radiogroup" aria-label="Rating">
        <span>Your rating</span>
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={`${i} star${i > 1 ? 's' : ''}`} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)} onClick={() => setRating(i)}>
            <Star size={24} className={i <= (hover || rating) ? 'on' : ''} />
          </button>
        ))}
      </div>
      <label>Review title<input name="title" required maxLength={80} placeholder="Sum it up in a few words" /></label>
      <label>Your review<textarea name="text" required rows="4" maxLength={900} placeholder="What did you love? Any tips for other trekkers?" /></label>
      <input name="_hp_field" className="hp" tabIndex={-1} autoComplete="new-password" aria-hidden="true" />
      <button className="btn btn-blue" disabled={sending}>{sending ? 'Sending…' : 'Submit review'}</button>
      {done && <p className="form-note" role="status">{success || 'Thank you! Your review has been sent and will appear once our team has approved it.'}</p>}
      {error && <p className="form-note error" role="alert">{error}</p>}
    </form>
  )
}
