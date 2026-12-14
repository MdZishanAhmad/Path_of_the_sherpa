import { readFile } from 'fs/promises'
import path from 'path'
import { uploadDir } from '@/lib/resources'

export const dynamic = 'force-dynamic'
const TYPES = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif' }

// Serves files uploaded through the admin (stored outside /public so they work after deploys).
export async function GET(_req, { params }) {
  const name = path.basename((params.path || []).join('/'))
  const type = TYPES[path.extname(name).toLowerCase()]
  if (!type || name.startsWith('.')) return new Response('Not found', { status: 404 })
  try {
    const file = await readFile(path.join(uploadDir(), name))
    return new Response(file, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}
