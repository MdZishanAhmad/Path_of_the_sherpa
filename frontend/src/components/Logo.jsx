import { useState } from 'react'
import { Link } from 'react-router-dom'
import { assetUrl } from '../api.js'

export default function Logo({ logo = {}, name = '', variant = 'dark', onClick }) {
  const [failedImage, setFailedImage] = useState('')
  const chosen = variant === 'light' && logo.lightImage ? logo.lightImage : logo.image
  const image = assetUrl(chosen)
  const showImage = Boolean(chosen && failedImage !== image)
  return (
    <Link to="/" className="logo" onClick={onClick} aria-label={`${name} — home`}>
      {showImage ? <img src={image} alt={name} className="logo-img" onError={() => setFailedImage(image)} /> : (
        <>
          <svg width="38" height="30" viewBox="0 0 38 30" fill="none" aria-hidden="true">
            <path d="M1 28 14 5l7 12 5-8 11 19z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M11 11l3-5 3 5" stroke="#e8a33d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{logo.line1}<b>{logo.line2}</b></span>
        </>
      )}
    </Link>
  )
}
