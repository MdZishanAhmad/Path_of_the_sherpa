import { prisma } from '@/lib/prisma'
import { parseJson } from '@/lib/utils'

const KEY = 'ai_bot'

export async function getBotConfig() {
  const row = await prisma.setting.findUnique({ where: { key: KEY } }).catch(() => null)
  const saved = parseJson(row?.value, {})
  return {
    geminiApiKey: String(saved.geminiApiKey || process.env.GEMINI_API_KEY || '').trim(),
    geminiModel: String(saved.geminiModel || process.env.GEMINI_MODEL || 'gemini-3.8-flash').trim(),
    openaiApiKey: String(saved.openaiApiKey || process.env.OPENAI_API_KEY || '').trim(),
    unsplashAccessKey: String(saved.unsplashAccessKey || process.env.UNSPLASH_ACCESS_KEY || '').trim(),
    pexelsApiKey: String(saved.pexelsApiKey || process.env.PEXELS_API_KEY || '').trim(),
  }
}

export function maskSecret(val) {
  const s = String(val || '').trim()
  if (!s) return ''
  if (s.length <= 8) return '••••••••'
  return `${s.slice(0, 4)}••••${s.slice(-4)}`
}

export async function saveBotConfig(patch) {
  const row = await prisma.setting.findUnique({ where: { key: KEY } }).catch(() => null)
  const current = parseJson(row?.value, {})
  const next = { ...current }

  for (const field of ['geminiApiKey', 'geminiModel', 'openaiApiKey', 'unsplashAccessKey', 'pexelsApiKey']) {
    if (!(field in patch)) continue
    const val = String(patch[field] ?? '').trim()
    if (val === '__CLEAR__') delete next[field]
    else if (val !== '') next[field] = val
  }

  const value = JSON.stringify(next)
  await prisma.setting.upsert({
    where: { key: KEY },
    update: { value },
    create: { key: KEY, value },
  })
  return getBotConfig()
}
