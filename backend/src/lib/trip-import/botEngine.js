import { cleanHtml } from '@/lib/sanitize'
import { slugify } from '@/lib/utils'
import { getBotConfig } from './botConfig'
import { BOT_TONE_PRESETS } from './botTonePresets'
import { computePostReadiness, runNepalTripFactCheck } from './factChecker'
import { fetchAndCacheTrekImages, pickLocalFallbackImage } from './internetImageFetcher'

const MONTH_MAP = {
  1: 'Jan', 2: 'Feb', 3: 'Mar', 4: 'Apr', 5: 'May', 6: 'Jun',
  7: 'Jul', 8: 'Aug', 9: 'Sep', 10: 'Oct', 11: 'Nov', 12: 'Dec',
}

function asString(val) {
  if (typeof val === 'string') return val.trim()
  if (typeof val === 'number' && Number.isFinite(val)) return String(val)
  return ''
}

function asInt(val, fallback = 0) {
  const m = asString(val).replace(/,/g, '').match(/\d+/)
  return m ? Number.parseInt(m[0], 10) : fallback
}

function asStringArray(val) {
  if (!Array.isArray(val)) return []
  return val.map((x) => (typeof x === 'string' ? x.trim() : '')).filter(Boolean)
}

function normalizeDifficulty(raw) {
  const lower = String(raw || '').toLowerCase()
  if (lower.includes('strenuous') || lower.includes('extreme') || lower.includes('hard') || lower.includes('demanding')) return 'Strenuous'
  if (lower.includes('challenging')) return 'Challenging'
  if (lower.includes('easy') || lower.includes('beginner') || lower.includes('leisure')) return 'Easy'
  return 'Moderate'
}

function formatAltitude(m) {
  if (!m || m <= 0) return ''
  return `${Number(m).toLocaleString('en-US')} m`
}

function textToHtml(raw) {
  const s = asString(raw)
  if (!s) return ''
  if (/<(p|h[2-4]|ul|ol|li|blockquote)\b/i.test(s)) return cleanHtml(s)
  const paras = s.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
  const html = paras.map((p) => `<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br />')}</p>`).join('')
  return cleanHtml(html)
}

function resolveToneInstruction(toneId, customTone) {
  const preset = BOT_TONE_PRESETS.find((t) => t.id === toneId)
  if (toneId === 'custom' && customTone?.trim()) return customTone.trim()
  return preset?.instruction || BOT_TONE_PRESETS[0].instruction
}

function tryParseJsonObject(rawText) {
  const cleaned = String(rawText || '')
    .replace(/^\s*```(?:json)?\s*\n?/i, '')
    .replace(/\n?\s*```\s*$/i, '')
    .replace(/,\s*([}\]])/g, '$1')
    .trim()
  if (!cleaned) return null
  try {
    return JSON.parse(cleaned)
  } catch {
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')
    if (start >= 0 && end > start) {
      try { return JSON.parse(cleaned.slice(start, end + 1)) } catch { return null }
    }
    return null
  }
}

async function callLlmForJson({ prompt, source, maxOutputTokens = 16384 }) {
  const cfg = await getBotConfig()
  const geminiKey = cfg.geminiApiKey
  const openaiKey = cfg.openaiApiKey

  if (!geminiKey && !(openaiKey && source.kind === 'text')) {
    throw new Error('Gemini API key is not configured. Click "API Settings" above to paste your GEMINI_API_KEY from Google AI Studio.')
  }

  let lastError = 'Extraction failed'
  const errors = []

  if (geminiKey) {
    const primaryModel = cfg.geminiModel || 'gemini-3.8-flash'
    const modelChain = Array.from(new Set([primaryModel, 'gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash']))

    const parts = [{ text: prompt }]
    if (source.kind === 'pdf') {
      parts.push({ inlineData: { mimeType: 'application/pdf', data: source.base64 } })
    } else {
      parts.push({ text: `\n\nSOURCE DOCUMENT (${source.label}):\n${source.text}` })
    }

    const buildBody = (useThinkingOff) => JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens,
        responseMimeType: 'application/json',
        ...(useThinkingOff ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
      },
    })

    const waitMs = [300, 600, 900]
    for (let i = 0; i < modelChain.length; i++) {
      const candidateModel = modelChain[i]
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(candidateModel)}:generateContent?key=${encodeURIComponent(geminiKey)}`
      let useThinkingOff = /2\.5/.test(candidateModel)

      for (let retry = 0; retry < 2; retry++) {
        const t0 = Date.now()
        try {
          const attempt = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: buildBody(useThinkingOff),
            signal: AbortSignal.timeout(45000),
          })

          if (!attempt.ok) {
            const errText = await attempt.text().catch(() => '')
            if (attempt.status === 400 && useThinkingOff) {
              useThinkingOff = false
              continue
            }
            lastError = `Gemini API error (${candidateModel}, HTTP ${attempt.status}): ${errText.slice(0, 220) || 'Request failed'}`
            const isTransient = [429, 500, 502, 503, 504].includes(attempt.status)
            if (!isTransient && attempt.status !== 404) throw new Error(lastError)
            errors.push(`${candidateModel}: HTTP ${attempt.status} (${Date.now() - t0}ms)`)
            // Move straight to next model on 404/429/503 instead of stalling
            break
          }

          const data = await attempt.json()
          const rawJsonText = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim()
          const parsed = tryParseJsonObject(rawJsonText)
          if (parsed) {
            console.log(`[bot-import] ${candidateModel} succeeded in ${Date.now() - t0}ms`)
            return parsed
          }

          lastError = `Model ${candidateModel} returned incomplete JSON.`
          if (retry === 0) await new Promise((r) => setTimeout(r, waitMs[i] ?? 500))
        } catch (err) {
          if (err instanceof Error && err.message.startsWith('Gemini API error') && !/429|500|502|503|504|404/.test(err.message)) {
            throw err
          }
          lastError = err instanceof Error ? err.message : 'Network error calling Gemini API'
          errors.push(`${candidateModel}: ${lastError} (${Date.now() - t0}ms)`)
          break
        }
      }
    }
  }

  if (openaiKey && source.kind === 'text') {
    try {
      const openaiModel = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini'
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openaiKey}` },
        body: JSON.stringify({
          model: openaiModel,
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: prompt },
            { role: 'user', content: `SOURCE DOCUMENT (${source.label}):\n${source.text}` },
          ],
        }),
        signal: AbortSignal.timeout(90000),
      })
      if (res.ok) {
        const data = await res.json()
        const content = data.choices?.[0]?.message?.content || ''
        const parsed = tryParseJsonObject(content)
        if (parsed) return parsed
      }
    } catch { /* fall through */ }
  }

  if (errors?.length && errors.length > 1) {
    throw new Error(`${lastError} (tried: ${errors.join(', ')})`)
  }
  throw new Error(lastError)
}

function buildTripPrompt(toneId, customTone, availableRegions, availableActivities) {
  const toneInstruction = resolveToneInstruction(toneId, customTone)
  const regionList = availableRegions.length ? availableRegions.join(', ') : 'Everest, Annapurna, Langtang, Manaslu, Dolpo, Mustang'
  const activityList = availableActivities.length ? availableActivities.join(', ') : 'Trekking, Peak Climbing, Cultural Tours'

  return `You are an expert Himalayan trekking & expedition data extraction assistant for "Path of the Sherpa".
Extract the provided client document (PDF, DOCX, or webpage text) into a single valid JSON object.

TONE & VOICE INSTRUCTION:
${toneInstruction}

CRITICAL ANTI-HALLUCINATION & ACCURACY RULES:
1. NEVER invent prices, distances, or walking hours if not present in the source. If a price is in NPR, convert roughly or leave USD 0 unless USD is stated.
2. Ignore SEO "Volume" and "KD" numbers if the document starts with a keyword table — never confuse search volume with price, days, or altitude.
3. For itinerary days:
   - NEVER compress day descriptions ("desc") into a short 1-sentence blurb! Preserve ALL route details, viewpoints, villages, pacing/rhythm advice, lodge arrival notes, and trekking tips as full, rich multi-paragraph text (separated by \\n\\n).
   - Use the OVERNIGHT / DESTINATION elevation for "altM" (integer meters, e.g. 4950).
4. Pick "region" from: [${regionList}] if it matches, otherwise the best region name.
5. Pick "activity" from: [${activityList}] if it matches, otherwise "Trekking".
6. Return ONLY valid JSON matching this exact shape:
{
  "name": "string",
  "slug": "string (kebab-case without leading slash)",
  "region": "string",
  "activity": "string",
  "tagline": "string (1-sentence hook)",
  "intro": "string (short 1-2 sentence intro below title)",
  "daysNum": 14,
  "daysLabel": "14 Days",
  "maxAltM": 5364,
  "difficulty": "Easy | Moderate | Challenging | Strenuous",
  "priceUsd": 1450,
  "privatePriceUsd": 0,
  "costNote": "string",
  "season": "Mar–May, Sep–Nov",
  "bestMonths": ["Mar", "Apr", "May", "Oct", "Nov"],
  "groupSize": "2–12",
  "startEnd": "Kathmandu",
  "accommodation": "Teahouse",
  "transport": "Private vehicle & domestic flight",
  "overview": "string (2-4 clean editorial paragraphs)",
  "highlights": ["string"],
  "whyChoose": [{ "title": "string", "text": "string" }],
  "itinerary": [
    {
      "day": 1,
      "title": "string",
      "altM": 1400,
      "desc": "string (FULL multi-paragraph description preserving all landmarks, pacing, and tips)"
    }
  ],
  "includes": ["string"],
  "excludes": ["string"],
  "faqs": [{ "q": "string", "a": "string" }],
  "groupPrices": [{ "size": "2–4 people", "price": 1450 }],
  "permits": [{ "name": "string", "fee": "string", "note": "string" }],
  "diffFitness": "string (e.g. Good cardio fitness)",
  "diffWalking": "string (e.g. 5–7 hrs/day)",
  "diffTerrain": "string (e.g. Stone steps & moraine)",
  "diffAltitude": "string (e.g. High — max 5,364 m)",
  "difficultyText": "string",
  "bestTime": "string",
  "accommodationText": "string",
  "foodText": "string",
  "transportText": "string",
  "permitsText": "string",
  "packingText": "string",
  "altitudeText": "string",
  "safetyText": "string",
  "seoTitle": "string",
  "seoDescription": "string",
  "reviewFlags": ["string"]
}`
}

function buildPostPrompt(toneId, customTone) {
  const toneInstruction = resolveToneInstruction(toneId, customTone)
  return `You are an editorial writer for "Path of the Sherpa" (a Kathmandu-based Himalayan trekking company).
Transform the provided source document into a well-structured blog article JSON object.

TONE & VOICE INSTRUCTION:
${toneInstruction}

Return ONLY valid JSON:
{
  "title": "string",
  "slug": "string (kebab-case)",
  "category": "Planning | Safety | Culture | Gear | Routes",
  "author": "Path of the Sherpa Team",
  "excerpt": "string (2-sentence summary)",
  "content": "string (rich HTML using <h2>, <h3>, <p>, <ul>, <li>, <blockquote>)",
  "readTime": 5,
  "seoTitle": "string",
  "seoDescription": "string"
}`
}

export async function runTrekBotExtraction({ source, tone, customTone, autoLinkMedia = true, regions = [], activities = [] }) {
  const tStart = Date.now()
  const raw = await callLlmForJson({
    prompt: buildTripPrompt(tone, customTone, regions, activities),
    source,
    maxOutputTokens: 16384,
  })
  const llmMs = Date.now() - tStart

  const name = asString(raw.name) || 'Untitled Imported Trek'
  const slug = slugify(asString(raw.slug) || name)
  const daysNum = asInt(raw.daysNum, Array.isArray(raw.itinerary) ? raw.itinerary.length : 0)
  const days = asString(raw.daysLabel) || (daysNum > 0 ? `${daysNum} Days` : '')
  const maxAltM = asInt(raw.maxAltM, 0)
  const alt = formatAltitude(maxAltM)

  const itinerary = Array.isArray(raw.itinerary)
    ? raw.itinerary.map((d, idx) => {
        const obj = d || {}
        const altM = asInt(obj.altM ?? obj.altitude, 0)
        return {
          day: asInt(obj.day, idx + 1),
          title: asString(obj.title) || `Day ${idx + 1}`,
          alt: altM > 0 ? formatAltitude(altM) : asString(obj.alt),
          desc: asString(obj.desc ?? obj.note),
        }
      })
    : []

  const bestMonths = Array.isArray(raw.bestMonths)
    ? raw.bestMonths.map((m) => (typeof m === 'number' ? MONTH_MAP[m] : asString(m).slice(0, 3))).filter(Boolean)
    : []

  const groupPrices = Array.isArray(raw.groupPrices)
    ? raw.groupPrices
        .map((gp) => ({ size: asString(gp?.size || gp?.label), price: asInt(gp?.price, 0) }))
        .filter((gp) => gp.size && gp.price > 0)
    : []

  const price = asInt(raw.priceUsd ?? raw.price, groupPrices[0]?.price || 0)

  let img = ''
  let gallery = []
  let linkedImagesCount = 0

  const tImg = Date.now()
  if (autoLinkMedia) {
    const regionStr = asString(raw.region)
    const fetched = await fetchAndCacheTrekImages({ query: name, fallbackQuery: regionStr, labelSlug: slug, limit: 2 })
    if (fetched.length > 0) {
      img = fetched[0]
      gallery = fetched
      linkedImagesCount = fetched.length
    } else {
      img = pickLocalFallbackImage(`${name} ${regionStr}`)
      linkedImagesCount = 1
    }
  }
  const imgMs = Date.now() - tImg

  const trek = {
    slug,
    name,
    region: asString(raw.region) || 'Everest',
    activity: asString(raw.activity) || 'Trekking',
    img,
    gallery,
    tagline: asString(raw.tagline),
    intro: asString(raw.intro),
    alt,
    maxAltM,
    days,
    daysNum,
    diff: normalizeDifficulty(raw.difficulty),
    price,
    privatePrice: asInt(raw.privatePriceUsd ?? raw.privatePrice, 0),
    costNote: asString(raw.costNote),
    season: asString(raw.season) || (bestMonths.length ? bestMonths.join(', ') : 'Mar–May, Sep–Nov'),
    bestMonths,
    groupSize: asString(raw.groupSize) || '2–12',
    startEnd: asString(raw.startEnd) || 'Kathmandu',
    accommodation: asString(raw.accommodation) || 'Teahouse',
    transport: asString(raw.transport),
    overview: textToHtml(raw.overview),
    highlights: asStringArray(raw.highlights),
    whyChoose: Array.isArray(raw.whyChoose)
      ? raw.whyChoose.map((w) => ({ title: asString(w?.title), text: asString(w?.text) })).filter((w) => w.title || w.text)
      : [],
    itinerary,
    includes: asStringArray(raw.includes),
    excludes: asStringArray(raw.excludes),
    faqs: Array.isArray(raw.faqs)
      ? raw.faqs.map((f) => ({ q: asString(f?.q ?? f?.question), a: asString(f?.a ?? f?.answer) })).filter((f) => f.q && f.a)
      : [],
    groupPrices,
    permits: Array.isArray(raw.permits)
      ? raw.permits.map((p) => ({ name: asString(p?.name), fee: asString(p?.fee), note: asString(p?.note) })).filter((p) => p.name)
      : [],
    diffFitness: asString(raw.diffFitness),
    diffWalking: asString(raw.diffWalking),
    diffTerrain: asString(raw.diffTerrain),
    diffAltitude: asString(raw.diffAltitude),
    difficultyText: textToHtml(raw.difficultyText),
    bestTime: textToHtml(raw.bestTime),
    accommodationText: textToHtml(raw.accommodationText),
    foodText: textToHtml(raw.foodText),
    transportText: textToHtml(raw.transportText),
    permitsText: textToHtml(raw.permitsText),
    packingText: textToHtml(raw.packingText),
    altitudeText: textToHtml(raw.altitudeText),
    safetyText: textToHtml(raw.safetyText),
    seoTitle: asString(raw.seoTitle) || name,
    seoDescription: asString(raw.seoDescription) || asString(raw.tagline),
  }

  const factCheck = runNepalTripFactCheck(trek)
  const llmFlags = asStringArray(raw.reviewFlags)
  const reviewFlags = Array.from(new Set([...llmFlags, ...factCheck.reviewFlags]))
  const warnings = Array.from(new Set([...(source.warnings || []), ...factCheck.warnings]))

  return {
    trek,
    reviewFlags,
    missingRequired: factCheck.missingRequired,
    warnings,
    linkedImagesCount,
    readinessScore: factCheck.readinessScore,
    readinessChecks: factCheck.readinessChecks,
    timings: { totalMs: Date.now() - tStart, llmMs, imgMs },
  }
}

export async function runPostBotExtraction({ source, tone, customTone, autoLinkMedia = true }) {
  const raw = await callLlmForJson({
    prompt: buildPostPrompt(tone, customTone),
    source,
    maxOutputTokens: 16384,
  })

  const title = asString(raw.title) || 'Untitled Imported Article'
  const slug = slugify(asString(raw.slug) || title)
  const content = cleanHtml(asString(raw.content))

  let img = ''
  let linkedImagesCount = 0
  if (autoLinkMedia) {
    const fetched = await fetchAndCacheTrekImages({ query: title, labelSlug: slug, limit: 1 })
    if (fetched[0]) {
      img = fetched[0]
      linkedImagesCount = 1
    } else {
      img = pickLocalFallbackImage(title)
      linkedImagesCount = 1
    }
  }

  const post = {
    title,
    slug,
    category: asString(raw.category) || 'Planning',
    author: asString(raw.author) || 'Path of the Sherpa Team',
    excerpt: asString(raw.excerpt),
    content,
    readTime: Math.max(1, asInt(raw.readTime, 5)),
    img,
    seoTitle: asString(raw.seoTitle) || title,
    seoDescription: asString(raw.seoDescription) || asString(raw.excerpt),
  }

  const { readinessScore, readinessChecks } = computePostReadiness(post)
  return {
    post,
    reviewFlags: [],
    missingRequired: [],
    warnings: source.warnings || [],
    linkedImagesCount,
    readinessScore,
    readinessChecks,
  }
}
