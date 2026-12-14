// Renders rich text written in the admin editor (it is sanitised on the server when saved).
export default function Rich({ html, className = '' }) {
  if (!html) return null
  return <div className={`rich ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
}
