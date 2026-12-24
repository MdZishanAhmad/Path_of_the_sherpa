export function computeTripReadiness(trek) {
  const hasTitleSlug = Boolean(trek.name?.trim().length >= 2 && trek.slug?.trim())
  const hasEditorial = Boolean(trek.tagline?.trim().length >= 2 && trek.overview?.replace(/<[^>]+>/g, ' ').trim().length >= 20)
  const hasPrice = Number(trek.price) > 0 || (Array.isArray(trek.groupPrices) && trek.groupPrices.length > 0)
  const hasItinerary = Array.isArray(trek.itinerary) && trek.itinerary.length > 0 && Number(trek.maxAltM) > 0
  const hasInclusions = Array.isArray(trek.includes) && trek.includes.length > 0 && Array.isArray(trek.excludes) && trek.excludes.length > 0
  const hasFaqs = Array.isArray(trek.faqs) && trek.faqs.length >= 2
  const hasSeo = Boolean(trek.seoTitle?.trim() && trek.seoDescription?.trim())
  const hasMedia = Boolean(trek.img?.trim())

  const checks = [
    { label: 'Title & Slug', passed: hasTitleSlug, weight: 10 },
    { label: 'Tagline & Overview', passed: hasEditorial, weight: 15 },
    { label: 'Pricing', passed: hasPrice, note: hasPrice ? undefined : 'Add base price or group prices', weight: 15 },
    { label: 'Itinerary & Altitude', passed: hasItinerary, note: hasItinerary ? undefined : 'Verify days & max altitude', weight: 20 },
    { label: 'Includes & Excludes', passed: hasInclusions, weight: 10 },
    { label: 'FAQs', passed: hasFaqs, weight: 10 },
    { label: 'SEO Meta', passed: hasSeo, weight: 10 },
    { label: 'Hero Image Linked', passed: hasMedia, weight: 10 },
  ]

  const readinessScore = checks.reduce((sum, item) => sum + (item.passed ? item.weight : 0), 0)
  return {
    readinessScore,
    readinessChecks: checks.map(({ label, passed, note }) => ({ label, passed, ...(note ? { note } : {}) })),
  }
}

export function computePostReadiness(post) {
  const plainLen = String(post.content || '').replace(/<[^>]+>/g, ' ').trim().length
  const checks = [
    { label: 'Title', passed: String(post.title || '').trim().length >= 4, weight: 20 },
    { label: 'Body Content (300+ chars)', passed: plainLen >= 300, weight: 30 },
    { label: 'Excerpt', passed: String(post.excerpt || '').trim().length >= 20, weight: 15 },
    { label: 'SEO Title', passed: Boolean(post.seoTitle?.trim()), weight: 15 },
    { label: 'SEO Description', passed: Boolean(post.seoDescription?.trim()), weight: 10 },
    { label: 'Hero Image Linked', passed: Boolean(post.img?.trim()), weight: 10 },
  ]
  const readinessScore = checks.reduce((sum, item) => sum + (item.passed ? item.weight : 0), 0)
  return { readinessScore, readinessChecks: checks.map(({ label, passed }) => ({ label, passed })) }
}

export function runNepalTripFactCheck(trek) {
  const reviewFlags = []
  const warnings = []

  if (trek.daysNum > 0 && trek.itinerary.length > 0 && trek.daysNum !== trek.itinerary.length) {
    reviewFlags.push(`Duration is ${trek.daysNum} days but ${trek.itinerary.length} itinerary day(s) extracted — verify duration.`)
  }
  if (trek.itinerary.length === 0) {
    warnings.push('No itinerary days found in source.')
  }

  const maxAltNum = Number(trek.maxAltM) || 0
  let prevAlt = null

  for (let i = 0; i < trek.itinerary.length; i++) {
    const day = trek.itinerary[i]
    const label = `Day ${day.day || i + 1}`
    const altMatch = String(day.alt || '').replace(/,/g, '').match(/\d+/)
    const alt = altMatch ? Number(altMatch[0]) : null
    const lowerText = `${day.title || ''} ${day.desc || ''}`.toLowerCase()

    if (alt !== null) {
      if (maxAltNum > 0 && alt > maxAltNum + 100) {
        reviewFlags.push(`${label}: altitude (${alt} m) exceeds trek Max Altitude (${maxAltNum} m) — verify.`)
      }
      if (prevAlt !== null && alt - prevAlt > 1200 && !/fly|flight|helicopter|heli|drive/.test(lowerText)) {
        reviewFlags.push(`${label}: sharp altitude jump (+${alt - prevAlt} m from ${prevAlt} m to ${alt} m) — verify overnight vs pass/summit elevation.`)
      }
      if (/kathmandu|departure|fly home|flight home/i.test(lowerText) && alt > 2000 && !/lukla|everest|pokhara/i.test(String(day.title || '').toLowerCase())) {
        reviewFlags.push(`${label}: Kathmandu/departure stage lists ${alt} m — verify if it should be 1,400 m.`)
      }
      prevAlt = alt
    }
  }

  const missingRequired = []
  const need = [
    ['Trek name', !trek.name || trek.name.length < 2],
    ['Region', !trek.region],
    ['Duration (days)', !trek.daysNum],
    ['Max altitude', !trek.maxAltM],
    ['Price (USD)', !trek.price && (!trek.groupPrices || !trek.groupPrices.length)],
    ['Tagline', !trek.tagline || trek.tagline.length < 2],
    ['Overview', !trek.overview || trek.overview.replace(/<[^>]+>/g, ' ').trim().length < 20],
  ]
  for (const [label, missing] of need) {
    if (missing) missingRequired.push(label)
  }

  const { readinessScore, readinessChecks } = computeTripReadiness(trek)
  return { reviewFlags, missingRequired, warnings, readinessScore, readinessChecks }
}
