import TrekBotStudio from '@/admin/TrekBotStudio'
import { getBotConfig, maskSecret } from '@/lib/trip-import/botConfig'

export const dynamic = 'force-dynamic'

export default async function TrekBotImportPage() {
  const cfg = await getBotConfig()
  return (
    <TrekBotStudio
      initialSettings={{
        hasGeminiKey: Boolean(cfg.geminiApiKey),
        geminiKeyHint: maskSecret(cfg.geminiApiKey),
        geminiModel: cfg.geminiModel || 'gemini-3.8-flash',
        hasOpenAiKey: Boolean(cfg.openaiApiKey),
        openaiKeyHint: maskSecret(cfg.openaiApiKey),
        hasUnsplashKey: Boolean(cfg.unsplashAccessKey),
        unsplashKeyHint: maskSecret(cfg.unsplashAccessKey),
        hasPexelsKey: Boolean(cfg.pexelsApiKey),
        pexelsKeyHint: maskSecret(cfg.pexelsApiKey),
      }}
    />
  )
}
