import { assetUrl } from '../api.js'

export default function Photo({ img, alt = '', className = '', eager = false, children }) {
  return <div className={`photo ${className}`}>{img && <img src={assetUrl(img)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />}{children}</div>
}
