import { prisma } from '@/lib/prisma'
import { admin, json } from '@/lib/api'
import { parseJson } from '@/lib/utils'

export const dynamic = 'force-dynamic'

const KEY = 'media_folders'
const cleanName = (s) => String(s || '').trim().replace(/[/\\]+/g, '-').slice(0, 60)

async function listFolders() {
  const [setting, used] = await Promise.all([
    prisma.setting.findUnique({ where: { key: KEY } }),
    prisma.media.findMany({ where: { folder: { not: '' } }, distinct: ['folder'], select: { folder: true } }),
  ])
  const saved = parseJson(setting?.value, [])
  const set = new Set([...(Array.isArray(saved) ? saved : []), ...used.map((u) => u.folder)].map(cleanName).filter(Boolean))
  return [...set].sort((a, b) => a.localeCompare(b))
}

async function saveFolders(folders) {
  const value = JSON.stringify(folders)
  await prisma.setting.upsert({
    where: { key: KEY },
    update: { value },
    create: { key: KEY, value },
  })
}

export const GET = admin(async () => {
  return json({ folders: await listFolders() })
})

export const POST = admin(async (req) => {
  const body = await req.json().catch(() => ({}))
  const name = cleanName(body.name)
  if (!name) return json({ error: 'Enter a folder name.' }, 400)
  const folders = await listFolders()
  if (!folders.includes(name)) {
    folders.push(name)
    folders.sort((a, b) => a.localeCompare(b))
    await saveFolders(folders)
  }
  return json({ folders, name }, 201)
})

export const DELETE = admin(async (req) => {
  const body = await req.json().catch(() => ({}))
  const name = cleanName(body.name)
  if (!name) return json({ error: 'Folder name required.' }, 400)
  await prisma.media.updateMany({ where: { folder: name }, data: { folder: '' } })
  const folders = (await listFolders()).filter((f) => f !== name)
  await saveFolders(folders)
  return json({ folders })
})
