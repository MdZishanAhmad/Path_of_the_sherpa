// Starter content for Regions, Activities and the extra trek-detail sections. Edit everything in /admin.
const p = (...t) => t.map((x) => `<p>${x}</p>`).join('')

export const regionsSeed = [
  { slug: 'everest', name: 'Everest', tagline: 'Walk the classic Sherpa trails beneath the world’s highest peaks.', summary: 'Sherpa villages, high monasteries and the road to Everest Base Camp.', img: '/images/everest-base-camp.jpg', maxAlt: '5,545 m', daysRange: '12–19 days',
    content: p('The Everest (Khumbu) region is the homeland of the Sherpa people and home to the highest mountain on earth. Trails climb from the airstrip at Lukla through rhododendron forests, suspension bridges and lively villages such as Namche Bazaar to the glacial moraine beneath Everest.', 'Expect teahouse lodges, prayer flags and mani walls, ancient monasteries such as Tengboche, and big views of Ama Dablam, Lhotse and Nuptse. It is Nepal’s most popular trekking region — rewarding, social and well supported.') + '<h2>Best time to go</h2>' + p('March–May and late September–November give the clearest skies and most stable conditions.') },
  { slug: 'annapurna', name: 'Annapurna', tagline: 'Forests, passes and villages beneath the Annapurna range.', summary: 'Varied landscapes from subtropical valleys to the high Thorong La pass.', img: '/images/annapurna-circuit.jpg', maxAlt: '5,416 m', daysRange: '5–18 days',
    content: p('The Annapurna region offers the greatest variety of any Nepal trek: terraced rice fields, rhododendron forest, deep gorges, high alpine desert and the dramatic Thorong La pass. Gurung and Thakali villages, hot springs and sacred Muktinath add culture to every day on the trail.', 'Routes range from short foothill walks to the full Annapurna Circuit and the Sanctuary trek, so it suits first-timers and experienced trekkers alike.') + '<h2>Best time to go</h2>' + p('Spring and autumn are ideal. The upper Mustang side of the circuit stays drier during the monsoon.') },
  { slug: 'langtang', name: 'Langtang', tagline: 'Glacier valleys and Tamang culture, close to Kathmandu.', summary: 'A beautiful, quiet valley just a day’s drive north of the capital.', img: '/images/langtang-valley.jpg', maxAlt: '4,984 m', daysRange: '7–10 days',
    content: p('Langtang is the nearest high-mountain trekking area to Kathmandu. The trail follows a glacial river valley through bamboo and oak forest and Tamang villages to Kyanjin Gompa, with Langtang Lirung towering overhead.', 'It is a gentle gradient, ideal if you have a shorter window, and the cheese factory at Kyanjin is a well-earned treat.') },
  { slug: 'manaslu', name: 'Manaslu', tagline: 'Remote villages beneath the world’s eighth-highest peak.', summary: 'A restricted-area circuit with Tibetan-influenced culture and the Larkya La pass.', img: '/images/manaslu-circuit.jpg', maxAlt: '5,160 m', daysRange: '14–18 days',
    content: p('The Manaslu Circuit is a quieter alternative to the Annapurna and Everest routes. It follows the Budhi Gandaki river into a Tibetan-influenced world of stone villages, monasteries and mani walls before crossing the Larkya La pass.', 'Because it is a restricted area, a licensed guide and a special permit are required — we arrange everything.') },
  { slug: 'dolpo', name: 'Dolpo', tagline: 'One of the most remote regions of Nepal.', summary: 'Turquoise Phoksundo Lake, Bon Buddhist villages and a trans-Himalayan landscape.', img: '/images/dolpo-region.jpg', maxAlt: '5,100 m', daysRange: '14–22 days',
    content: p('Dolpo lies in the rain shadow of the Dhaulagiri range. Trekking here means crossing high passes, camping or staying in simple lodges, and visiting ancient Bon and Buddhist monasteries on the edge of the Tibetan plateau.', 'Treks to Dolpo are for adventurous walkers who want solitude; the best season is early summer to autumn.') },
  { slug: 'mustang', name: 'Mustang', tagline: 'The former Kingdom of Lo, behind the Himalaya.', summary: 'Desert canyons, painted cliffs and the walled city of Lo Manthang.', img: '/images/mustang-region.jpg', maxAlt: '4,200 m', daysRange: '10–14 days',
    content: p('Upper Mustang is a high, arid landscape of eroded cliffs, cave dwellings, whitewashed monasteries and the medieval walled capital of Lo Manthang. Its culture is almost purely Tibetan.', 'Because it sits in the Himalayan rain shadow, Mustang can be trekked even in the monsoon months.') },
]

export const activitiesSeed = [
  { slug: 'trekking', name: 'Trekking', icon: 'Footprints', tagline: 'Teahouse treks and camping routes across the Himalaya.', summary: 'Classic and off-the-beaten-path treks with local Sherpa guides.', img: '/images/everest-base-camp.jpg',
    content: p('Trekking is what we do best. Choose from short valley walks to high-pass circuits — all with licensed guides, acclimatization built into every itinerary and permits handled for you.') },
  { slug: 'peak-climbing', name: 'Peak Climbing', icon: 'MountainSnow', tagline: 'Step up from trekking to a Himalayan summit.', summary: 'Non-technical trekking peaks with experienced climbing guides.', img: '/images/manaslu-circuit.jpg',
    content: p('For trekkers who want a summit day, Nepal’s trekking peaks are a great introduction to mountaineering. Tell us your experience and we’ll recommend a suitable objective and the training to prepare.') },
  { slug: 'cultural-tours', name: 'Cultural & Heritage Tours', icon: 'Compass', tagline: 'Temples, old towns and living traditions.', summary: 'Kathmandu Valley, Pokhara, Lumbini and beyond.', img: '/images/himalaya-guides.jpg',
    content: p('Combine your trek with the temples and old squares of the Kathmandu Valley, the lakeside city of Pokhara or the birthplace of Buddha at Lumbini. We design private cultural itineraries of any length.') },
  { slug: 'helicopter-tours', name: 'Helicopter Tours', icon: 'Plane', tagline: 'See the Himalaya from the air.', summary: 'Scenic flights and Everest Base Camp helicopter return.', img: '/images/himalaya-hero.jpg',
    content: p('Short on time or want a once-in-a-lifetime view? Scenic helicopter flights and trek-and-fly options let you see the highest mountains with minimum walking. Ask us for current options.') },
  { slug: 'wildlife-nature', name: 'Wildlife & Nature', icon: 'Trees', tagline: 'Jungle safaris and birdwatching.', summary: 'Chitwan, Bardia and other national parks.', img: '/images/langtang-valley.jpg',
    content: p('Nepal’s lowland national parks protect rhinos, tigers, elephants and hundreds of bird species. A jungle stay pairs well with a trek for a complete journey from the plains to the peaks.') },
]

const regionPermits = {
  Everest: ['Sagarmatha National Park entry permit', 'Khumbu Pasang Lhamu rural municipality permit'],
  Annapurna: ['Annapurna Conservation Area Permit (ACAP)', 'TIMS card'],
  Langtang: ['Langtang National Park entry permit', 'TIMS card'],
  Manaslu: ['Manaslu Restricted Area Permit', 'Manaslu Conservation Area Permit', 'Annapurna Conservation Area Permit (Tilje–Dharapani section)', 'TIMS card'],
  Dolpo: ['Lower Dolpo restricted area permit', 'Shey Phoksundo National Park entry permit'],
  Mustang: ['Upper Mustang restricted area permit', 'Annapurna Conservation Area Permit (ACAP)'],
}
const regionMonths = { Dolpo: ['May', 'Jun', 'Jul', 'Aug', 'Sep'], Mustang: ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'] }
const byDiff = {
  Moderate: { fitness: 'Moderate — regular walking or cardio helps', walking: '4–6 hours a day', terrain: 'Well-made trails with some steep ascents', rating: 'Moderate' },
  Challenging: { fitness: 'Good — train for several weeks beforehand', walking: '5–7 hours a day', terrain: 'Steep trails, stone steps and high passes', rating: 'Challenging' },
  Strenuous: { fitness: 'Very good — previous multi-day trekking is recommended', walking: '6–8 hours a day', terrain: 'Remote, rough trails and high passes', rating: 'Strenuous' },
}

// Fills the new detail sections of a trek from the data it already has (edit in /admin afterwards).
export function trekExtras(t) {
  const d = byDiff[t.diff] || byDiff.Moderate
  return {
    activity: 'Trekking',
    intro: `${t.name} is a ${t.days.toLowerCase()} ${t.diff.toLowerCase()} trek in Nepal’s ${t.region} region, reaching ${t.alt}. ${t.tagline}`,
    whyChoose: JSON.stringify([
      { title: 'Local Sherpa leadership', text: `Your guide knows the ${t.region} trails, weather and villages first-hand.` },
      { title: 'Acclimatization built in', text: 'The schedule includes rest and acclimatization days, with daily health checks.' },
      { title: 'Small groups', text: `Groups of ${t.groupSize} keep the pace flexible and the experience personal.` },
      { title: 'Everything arranged', text: 'Permits, lodges, meals on the trail and transfers are organised by our Kathmandu team.' },
    ]),
    routeMapNote: 'Illustration of the route — your guide will share detailed maps before you start.',
    diffFitness: d.fitness, diffWalking: d.walking, diffTerrain: d.terrain, diffAltitude: `Up to ${t.alt}`,
    difficultyText: p(`${t.name} is graded <b>${d.rating}</b>. You do not need technical climbing skills, but you do need good general fitness and a positive attitude. We recommend regular cardio and hill walking for at least 6–8 weeks beforehand.`),
    bestMonths: JSON.stringify(regionMonths[t.region] || ['Mar', 'Apr', 'May', 'Oct', 'Nov']),
    groupPrices: JSON.stringify([{ size: `Group of ${t.groupSize}`, price: t.price }]),
    costNote: 'Private departures and solo travellers: please ask for a quote.',
    permits: JSON.stringify((regionPermits[t.region] || ['Trekking permits']).map((name) => ({ name, fee: 'Included', note: '' }))),
  }
}
