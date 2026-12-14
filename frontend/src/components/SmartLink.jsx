import { Link } from 'react-router-dom'
import { isExternal, isSpecial } from '../utils.js'

// Internal links use the router; external, mailto:, tel: and #anchors use a plain <a>.
export default function SmartLink({ to = '/', newTab = false, children, ...rest }) {
  const ext = isExternal(to)
  if (ext || isSpecial(to) || newTab) return <a href={to} {...(newTab || ext ? { target: '_blank', rel: 'noreferrer' } : {})} {...rest}>{children}</a>
  return <Link to={to} {...rest}>{children}</Link>
}
