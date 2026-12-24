import { admin, json } from '@/lib/api'
import { getBotConfig, maskSecret, saveBotConfig } from '@/lib/trip-import/botConfig'

export const dynamic = 'force-dynamic'

function publicSummary(cfg) {
  return {
    hasGeminiKey: Boolean(cfg.geminiApiKey),
    geminiKeyHint: maskSecret(cfg.geminiApiKey),
    geminiModel: cfg.geminiModel || 'gemini-3.8-flash',
    hasOpenAiKey: Boolean(cfg.openaiApiKey),
    openaiKeyHint: maskSecret(cfg.openaiApiKey),
    hasUnsplashKey: Boolean(cfg.unsplashAccessKey),
    unsplashKeyHint: maskSecret(cfg.unsplashAccessKey),
    hasPexelsKey: Boolean(cfg.pexelsApiKey),
    pexelsKeyHint: maskSecret(cfg.pexelsApiKey),
  }
}

export const GET = admin(async () => {
  return json(publicSummary(await getBotConfig()))
})

export const PUT = admin(async (req) => {
  const body = await req.json().catch(() => ({}))
  const updated = await saveBotConfig(body)
  return json(publicSummary(updated))
})
