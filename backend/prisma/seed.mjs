// Seeds the database with the content that used to live in src/data/*.js.
// Safe to run more than once: it only fills tables/settings that are still empty.
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { treks, gallery } from './seed-data/treks.mjs'
import { posts } from './seed-data/blog.mjs'
import { team } from './seed-data/team.mjs'
import { reviews } from './seed-data/reviews.mjs'
import { faqGroups, homeFaqs } from './seed-data/faqs.mjs'
import { regionsSeed, activitiesSeed, trekExtras } from './seed-data/extras.mjs'
import { siteDefaults, listsDefaults, statsDefaults, packingDefaults, menusSeed, pagesSeed } from '../src/lib/defaults.mjs'

const prisma = new PrismaClient()
const J = (v) => JSON.stringify(v)
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const para = (s) => `<p>${esc(s)}</p>`

async function seedAdmin() {
  if (await prisma.adminUser.count()) return console.log('• admin user already exists')
  const email = (process.env.ADMIN_EMAIL || 'admin@pathofthesherpa.com').toLowerCase()
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!'
  await prisma.adminUser.create({ data: { email, name: 'Admin', passwordHash: await bcrypt.hash(password, 11) } })
  console.log(`✓ admin user created: ${email}  (password from ADMIN_PASSWORD — change it after first login)`)
}

async function seedSettings() {
  const defs = { site: siteDefaults, lists: listsDefaults, stats: statsDefaults, packing: packingDefaults }
  for (const [key, value] of Object.entries(defs)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value: J(value) } })
  }
  console.log('✓ settings')
}

async function seedMenus() {
  if (await prisma.menu.count()) return console.log('• menus already exist')
  for (const m of menusSeed) {
    const menu = await prisma.menu.create({ data: { key: m.key, title: m.title, location: m.location, order: m.order, autoSource: m.autoSource || '' } })
    let i = 0
    for (const it of m.items) {
      const parent = await prisma.menuItem.create({ data: { menuId: menu.id, label: it.label, url: it.url, description: it.description || '', autoChildren: it.autoChildren || '', order: i++ } })
      let j = 0
      for (const c of it.children || []) {
        await prisma.menuItem.create({ data: { menuId: menu.id, parentId: parent.id, label: c.label, url: c.url, description: c.description || '', order: j++ } })
      }
    }
  }
  console.log('✓ menus')
}

async function seedPages() {
  for (const p of pagesSeed) {
    const exists = await prisma.page.findUnique({ where: { slug: p.slug } })
    if (exists) continue
    await prisma.page.create({
      data: {
        slug: p.slug, title: p.title, template: p.template, system: !!p.system,
        heroTitle: p.heroTitle || '', heroSub: p.heroSub || '', heroImage: p.heroImage || '', content: p.content || '',
        data: J(p.data || {}), seoTitle: p.seoTitle || '', seoDescription: p.seoDescription || '',
      },
    })
  }
  console.log('✓ pages')
}

async function seedTreks() {
  if (await prisma.trek.count()) return console.log('• treks already exist')
  let order = 0
  for (const t of treks) {
    await prisma.trek.create({
      data: {
        slug: t.slug, name: t.name, region: t.region, img: t.img, tagline: t.tagline, alt: t.alt, maxAltM: t.maxAltM, days: t.days, daysNum: t.daysNum,
        diff: t.diff, price: t.price, season: t.season, groupSize: t.groupSize, startEnd: t.startEnd, accommodation: t.accommodation, transport: t.transport,
        featured: !!t.featured, order: order++, overview: t.overview.map(para).join(''),
        highlights: J(t.highlights), itinerary: J(t.itinerary), includes: J(t.includes), excludes: J(t.excludes),
        faqs: J(t.faqs.map(([q, a]) => ({ q, a }))),
      },
    })
  }
  console.log(`✓ ${treks.length} treks`)
}

const blocksToHtml = (body) => body.map((b) => {
  if (typeof b === 'string') return para(b)
  if (b.h) return `<h2>${esc(b.h)}</h2>`
  if (b.ul) return `<ul>${b.ul.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`
  if (b.quote) return `<blockquote>${esc(b.quote)}</blockquote>`
  return ''
}).join('')

async function seedPosts() {
  if (await prisma.post.count()) return console.log('• posts already exist')
  for (const p of posts) {
    const d = new Date(`${p.date} 12:00:00 UTC`)
    await prisma.post.create({
      data: { slug: p.slug, title: p.title, category: p.category, author: p.author, img: p.img, excerpt: p.excerpt, readTime: p.readTime, content: blocksToHtml(p.body), publishedAt: isNaN(d) ? new Date() : d },
    })
  }
  console.log(`✓ ${posts.length} posts`)
}

async function seedTeam() {
  if (await prisma.teamMember.count()) return console.log('• team already exists')
  let order = 0
  for (const m of team) {
    await prisma.teamMember.create({ data: { slug: m.slug, name: m.name, role: m.role, exp: m.exp, specialty: m.specialty, languages: J(m.languages), certs: J(m.certs), bio: m.bio, photo: m.photo || '', order: order++ } })
  }
  console.log(`✓ ${team.length} team members`)
}

async function seedReviews() {
  if (await prisma.review.count()) return console.log('• reviews already exist')
  let featured = 0
  for (const r of reviews) {
    const d = new Date(`1 ${r.date} 12:00:00 UTC`)
    const isFeatured = r.rating === 5 && featured < 6
    if (isFeatured) featured++
    await prisma.review.create({
      data: { name: r.name, country: r.country, trekSlug: r.trek, rating: r.rating, title: r.title, text: r.text, status: 'approved', featured: isFeatured, createdAt: isNaN(d) ? new Date() : d },
    })
  }
  console.log(`✓ ${reviews.length} reviews (sample reviews — replace with real ones)`)
}

async function seedFaqs() {
  if (await prisma.faqGroup.count()) return console.log('• faqs already exist')
  const home = new Set(homeFaqs.map((f) => f[0]))
  let g = 0
  for (const grp of faqGroups) {
    const group = await prisma.faqGroup.create({ data: { name: grp.group, order: g++ } })
    let i = 0
    for (const [q, a] of grp.items) {
      await prisma.faq.create({ data: { groupId: group.id, question: q, answer: para(a), order: i++, showOnHome: home.has(q) } })
    }
  }
  console.log('✓ faqs')
}

async function seedGallery() {
  if (await prisma.galleryItem.count()) return console.log('• gallery already exists')
  let order = 0
  for (const g of gallery) await prisma.galleryItem.create({ data: { img: g.img, caption: g.caption, tag: g.tag, order: order++ } })
  console.log(`✓ ${gallery.length} gallery photos`)
}

async function seedRegions() {
  if (await prisma.region.count()) return console.log('• regions already exist')
  let order = 0
  for (const r of regionsSeed) await prisma.region.create({ data: { ...r, order: order++ } })
  console.log(`✓ ${regionsSeed.length} regions`)
}

async function seedActivities() {
  if (await prisma.activity.count()) return console.log('• activities already exist')
  let order = 0
  for (const a of activitiesSeed) await prisma.activity.create({ data: { ...a, order: order++ } })
  console.log(`✓ ${activitiesSeed.length} activities`)
}

// Treks created before the detail sections existed get starter text for the new fields.
async function backfillTreks() {
  const rows = await prisma.trek.findMany({ where: { intro: '' } })
  for (const t of rows) await prisma.trek.update({ where: { id: t.id }, data: trekExtras(t) })
  if (rows.length) console.log(`✓ filled the new detail sections on ${rows.length} treks`)
}

// Existing sites: make sure the header menu has an Activities dropdown.
async function ensureMenus() {
  const header = await prisma.menu.findUnique({ where: { key: 'header' }, include: { items: true } })
  if (!header || header.items.some((i) => i.autoChildren === 'activities')) return
  const top = header.items.filter((i) => !i.parentId).sort((a, b) => a.order - b.order)
  const treks = top.find((i) => i.autoChildren === 'treks')
  const at = treks ? treks.order + 1 : top.length
  await prisma.menuItem.updateMany({ where: { menuId: header.id, parentId: null, order: { gte: at } }, data: { order: { increment: 1 } } })
  await prisma.menuItem.create({ data: { menuId: header.id, label: 'Activities', url: '/activities', autoChildren: 'activities', order: at } })
  console.log('✓ added the Activities dropdown to the header menu')
}

async function main() {
  await seedAdmin()
  await seedSettings()
  await seedMenus()
  await seedPages()
  await seedTreks()
  await seedPosts()
  await seedTeam()
  await seedReviews()
  await seedFaqs()
  await seedGallery()
  await seedRegions()
  await seedActivities()
  await backfillTreks()
  await ensureMenus()
  console.log('\nDone. Start the backend with `npm run dev` and open http://localhost:3000/admin')
}

main().catch((e) => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
