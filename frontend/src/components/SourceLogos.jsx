// Brand marks for review platforms. (Upload official artwork in Admin → Site settings to replace these.)
export function GoogleMark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  )
}

export function GoogleLogo({ height = 22 }) {
  return (
    <span className="brand-logo" style={{ height }} aria-label="Google">
      <GoogleMark size={height} />
      <svg height={height} width={height * 3.35} viewBox="0 0 80 24" aria-hidden="true"><text x="0" y="19" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="21"><tspan fill="#4285F4">G</tspan><tspan fill="#EA4335">o</tspan><tspan fill="#FBBC05">o</tspan><tspan fill="#4285F4">g</tspan><tspan fill="#34A853">l</tspan><tspan fill="#EA4335">e</tspan></text></svg>
    </span>
  )
}

export function TripAdvisorMark({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="#34E0A1" />
      <path d="M6 20.5c1.4-1.3 3.6-2.2 6.2-2.4 3.2-2.4 7.3-3.6 11.8-3.6s8.6 1.2 11.8 3.6c2.6.2 4.8 1.1 6.2 2.4h-5.1a9 9 0 1 1-4.7 11.9L24 36.8l-2.2-4.4A9 9 0 1 1 11.1 20.5z" fill="#000" />
      <circle cx="15.6" cy="27.6" r="6.3" fill="#fff" /><circle cx="32.4" cy="27.6" r="6.3" fill="#fff" />
      <circle cx="15.6" cy="27.6" r="3.2" fill="#000" /><circle cx="32.4" cy="27.6" r="3.2" fill="#000" />
      <path d="M24 31.6l-2.3-3.5h4.6z" fill="#000" />
    </svg>
  )
}

export function TripAdvisorLogo({ height = 22 }) {
  return (
    <span className="brand-logo" style={{ height }} aria-label="Tripadvisor">
      <TripAdvisorMark size={height + 2} />
      <span className="ta-word" style={{ fontSize: height * 0.82 }}>Tripadvisor</span>
    </span>
  )
}

// source: 'google' | 'tripadvisor' | other → logo (custom image wins)
export function SourceLogo({ source, logo, height = 20 }) {
  if (logo) return <img src={logo} alt={source} style={{ height }} className="brand-img" />
  if (source === 'google') return <GoogleLogo height={height} />
  if (source === 'tripadvisor') return <TripAdvisorLogo height={height} />
  return null
}
