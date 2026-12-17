import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import crypto from 'crypto'
import { prisma } from '@/lib/prisma'
import { admin, json } from '@/lib/api'
import { uploadDir } from '@/lib/resources'
import { slugify } from '@/lib/utils'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'image/avif': '.avif' }
const MAX = 10 * 1024 * 1024

// Magic-number check so a renamed file can't pass as an image.
const sniff = (b) =>
  (b[0] === 0xff && b[1] === 0xd8) || (b[0] === 0x89 && b[1] === 0x50) || (b[0] === 0x47 && b[1] === 0x49) ||
  (b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57) || (b.length > 12 && b.toString('ascii', 4, 8) === 'ftyp')

export const POST = admin(async (req) => {
  const form = await req.formData()
  const folder = String(form.get('folder') || '').trim().slice(0, 60)
  const files = form.getAll('file').filter((f) => typeof f === 'object' && f.arrayBuffer)
  if (!files.length) return json({ error: 'Choose at least one image.' }, 400)
  await mkdir(uploadDir(), { recursive: true })
  const saved = []
  for (const f of files) {
    const ext = TYPES[f.type]
    if (!ext) return json({ error: `“${f.name}” is not a supported image (use JPG, PNG, WebP, GIF or AVIF).` }, 400)
    if (f.size > MAX) return json({ error: `“${f.name}” is larger than 10 MB.` }, 400)
    const buf = Buffer.from(await f.arrayBuffer())
    if (!sniff(buf)) return json({ error: `“${f.name}” does not look like a valid image.` }, 400)
    const base = slugify(path.parse(f.name).name).slice(0, 40) || 'image'
    const filename = `${base}-${crypto.randomBytes(4).toString('hex')}${ext}`
    await writeFile(path.join(uploadDir(), filename), buf)
    const row = await prisma.media.create({ data: { filename, originalName: f.name.slice(0, 120), mime: f.type, size: buf.length, folder } })
    saved.push({ ...row, createdAt: row.createdAt.toISOString(), url: `/media/${filename}` })
  }
  return json({ files: saved }, 201)
})
