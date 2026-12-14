import { schemas, pageSchema } from './schemas'

const published = [['', 'All'], ['true', 'Published'], ['false', 'Draft']]

// Admin list screens. Column types: text, link (to the editor), image, toggle, badge, date, money, stars, option, mono
const regionDefaults = { name: '', slug: '', tagline: '', summary: '', img: '', heroImage: '', maxAlt: '', daysRange: '', content: '', showOnHome: true, published: true, seoTitle: '', seoDescription: '' }
export const ADMIN = {
  regions: {
    title: 'Regions', singular: 'region', newLabel: 'Add region', orderable: true, intro: 'Each region gets its own page (/regions/…) with text-editor content and its treks listed automatically. Also used for the Treks menu and trek filters.',
    columns: [{ key: 'img', label: '', type: 'image' }, { key: 'name', label: 'Region', type: 'link' }, { key: 'daysRange', label: 'Duration' }, { key: 'maxAlt', label: 'Max altitude' }, { key: 'showOnHome', label: 'On home', type: 'toggle' }, { key: 'published', label: 'Live', type: 'toggle' }],
    defaults: regionDefaults, schema: schemas.regions, view: (r) => `/regions/${r.slug}`, site: true,
  },
  activities: {
    title: 'Activities', singular: 'activity', newLabel: 'Add activity', orderable: true, intro: 'Trekking, peak climbing, tours… Each activity has its own page (/activities/…) and appears in the Activities menu.',
    columns: [{ key: 'img', label: '', type: 'image' }, { key: 'name', label: 'Activity', type: 'link' }, { key: 'tagline', label: 'Tagline' }, { key: 'published', label: 'Live', type: 'toggle' }],
    defaults: { name: '', slug: '', icon: 'Mountain', tagline: '', summary: '', img: '', heroImage: '', content: '', published: true, seoTitle: '', seoDescription: '' }, schema: schemas.activities, view: (r) => `/activities/${r.slug}`, site: true,
  },
  pages: {
    title: 'Pages', singular: 'page', newLabel: 'Add page', intro: 'Every page of the website. Built-in pages keep their layout, but all their text, images and sections can be edited. Add your own pages with the text editor.',
    columns: [
      { key: 'title', label: 'Page', type: 'link' }, { key: 'slug', label: 'Address', type: 'slug' }, { key: 'template', label: 'Type', type: 'badge' },
      { key: 'published', label: 'Live', type: 'toggle', hideIf: (r) => r.system }, { key: 'updatedAt', label: 'Updated', type: 'date' },
    ],
    filters: [{ key: 'template', label: 'Type', options: [['', 'All types'], ['home', 'Home'], ['legal', 'Legal'], ['default', 'Custom']] }],
    defaults: { title: '', template: 'default', system: false, published: true, content: '', data: {}, heroTitle: '', heroSub: '', heroImage: '', seoTitle: '', seoDescription: '' },
    schemaFor: pageSchema, view: (r) => (r.slug === 'home' ? '/' : `/${r.slug}`), site: true,
  },
  treks: {
    title: 'Treks', singular: 'trek', newLabel: 'Add trek', orderable: true, intro: 'Trek pages, the trek menus, the home slider and the comparison table all read from here. Drag order = display order.',
    columns: [
      { key: 'img', label: '', type: 'image' }, { key: 'name', label: 'Trek', type: 'link' }, { key: 'region', label: 'Region' }, { key: 'activity', label: 'Activity' }, { key: 'days', label: 'Duration' },
      { key: 'diff', label: 'Difficulty', type: 'badge' }, { key: 'price', label: 'From', type: 'money' }, { key: 'featured', label: 'Most loved', type: 'toggle' }, { key: 'published', label: 'Live', type: 'toggle' },
    ],
    filters: [{ key: 'published', label: 'Status', options: published }],
    defaults: { name: '', slug: '', region: '', activity: 'Trekking', intro: '', whyChoose: [], routeMap: '', routeMapNote: '', diffFitness: '', diffWalking: '', diffTerrain: '', diffAltitude: '', difficultyText: '', bestTime: '', bestMonths: [], groupPrices: [], privatePrice: 0, costNote: '', accommodationText: '', foodText: '', transportText: '', permits: [], permitsText: '', packingText: '', altitudeText: '', safetyText: '', gallery: [], img: '', tagline: '', alt: '', maxAltM: 0, days: '', daysNum: 0, diff: 'Moderate', price: 0, season: '', groupSize: '2–12', startEnd: 'Kathmandu', accommodation: 'Teahouse', transport: '', featured: false, published: true, overview: '', highlights: [], itinerary: [], includes: [], excludes: [], faqs: [], seoTitle: '', seoDescription: '' },
    schema: schemas.treks, view: (r) => `/treks/${r.slug}`,
  },
  posts: {
    title: 'Blog posts', singular: 'article', newLabel: 'Write article', intro: 'Articles for the blog. Write them with the text editor.',
    columns: [
      { key: 'img', label: '', type: 'image' }, { key: 'title', label: 'Title', type: 'link' }, { key: 'category', label: 'Category', type: 'badge' }, { key: 'author', label: 'Author' },
      { key: 'publishedAt', label: 'Date', type: 'date' }, { key: 'published', label: 'Live', type: 'toggle' },
    ],
    filters: [{ key: 'published', label: 'Status', options: published }],
    defaults: { title: '', slug: '', category: 'Planning', author: '', img: '', excerpt: '', content: '', readTime: 5, published: true, publishedAt: '', seoTitle: '', seoDescription: '' },
    schema: schemas.posts, view: (r) => `/blog/${r.slug}`,
  },
  team: {
    title: 'Team & guides', singular: 'team member', newLabel: 'Add team member', orderable: true,
    columns: [{ key: 'photo', label: '', type: 'image' }, { key: 'name', label: 'Name', type: 'link' }, { key: 'role', label: 'Role' }, { key: 'exp', label: 'Experience' }, { key: 'published', label: 'Live', type: 'toggle' }],
    defaults: { name: '', slug: '', role: '', exp: '', specialty: '', languages: [], certs: [], bio: '', photo: '', published: true },
    schema: schemas.team, view: () => '/team',
  },
  reviews: {
    title: 'Reviews', singular: 'review', newLabel: 'Add review', intro: 'Reviews sent through the website arrive as “Pending”. Approve them to publish.',
    columns: [
      { key: 'name', label: 'Name', type: 'link' }, { key: 'trekSlug', label: 'Trek', type: 'option', optionsFrom: 'treks' }, { key: 'source', label: 'Source', type: 'badge' }, { key: 'rating', label: 'Rating', type: 'stars' },
      { key: 'title', label: 'Title' }, { key: 'status', label: 'Status', type: 'badge' }, { key: 'featured', label: 'Home', type: 'toggle' }, { key: 'createdAt', label: 'Date', type: 'date' },
    ],
    filters: [{ key: 'status', label: 'Status', options: [['', 'All'], ['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected']] }, { key: 'source', label: 'Source', options: [['', 'All sources'], ['website', 'Website'], ['google', 'Google'], ['tripadvisor', 'TripAdvisor']] }],
    quick: [{ label: 'Approve', patch: { status: 'approved' }, show: (r) => r.status !== 'approved' }, { label: 'Reject', patch: { status: 'rejected' }, show: (r) => r.status === 'pending' }],
    defaults: { name: '', country: '', trekSlug: '', rating: 5, title: '', text: '', status: 'approved', source: 'website', featured: false, createdAt: '' },
    schema: schemas.reviews, view: () => '/reviews',
  },
  faqs: {
    title: 'FAQs', singular: 'question', newLabel: 'Add question', orderable: true,
    columns: [{ key: 'question', label: 'Question', type: 'link' }, { key: 'groupId', label: 'Group', type: 'option', optionsFrom: 'faqGroups' }, { key: 'showOnHome', label: 'On home', type: 'toggle' }, { key: 'published', label: 'Live', type: 'toggle' }],
    filters: [{ key: 'groupId', label: 'Group', optionsFrom: 'faqGroups' }],
    defaults: { groupId: '', question: '', answer: '', showOnHome: false, published: true },
    schema: schemas.faqs, view: () => '/faq',
  },
  'faq-groups': {
    title: 'FAQ groups', singular: 'group', newLabel: 'Add group', orderable: true, intro: 'The tabs on the FAQ page.',
    columns: [{ key: 'name', label: 'Group', type: 'link' }], defaults: { name: '' }, schema: schemas['faq-groups'], view: () => '/faq',
  },
  gallery: {
    title: 'Gallery', singular: 'photo', newLabel: 'Add photo', orderable: true,
    columns: [{ key: 'img', label: '', type: 'image' }, { key: 'caption', label: 'Caption', type: 'link' }, { key: 'tag', label: 'Category', type: 'badge' }, { key: 'published', label: 'Live', type: 'toggle' }],
    defaults: { img: '', caption: '', tag: '', published: true }, schema: schemas.gallery, view: () => '/gallery',
  },
  enquiries: {
    title: 'Enquiries', singular: 'enquiry', noCreate: true, intro: 'Messages from the contact form and trek booking enquiries.', exportUrl: '/api/admin/export/enquiries',
    columns: [
      { key: 'createdAt', label: 'Received', type: 'date' }, { key: 'type', label: 'Type', type: 'badge' }, { key: 'name', label: 'Name', type: 'link' }, { key: 'email', label: 'Email' },
      { key: 'trekSlug', label: 'Trek', type: 'option', optionsFrom: 'treks' }, { key: 'status', label: 'Status', type: 'badge' },
    ],
    filters: [{ key: 'status', label: 'Status', options: [['', 'All'], ['new', 'New'], ['read', 'Read'], ['replied', 'Replied'], ['archived', 'Archived']] }, { key: 'type', label: 'Type', options: [['', 'All types'], ['contact', 'Contact'], ['booking', 'Booking']] }],
    quick: [{ label: 'Mark replied', patch: { status: 'replied' }, show: (r) => r.status === 'new' || r.status === 'read' }],
    schema: schemas.enquiries, replyTo: true,
  },
  subscribers: {
    title: 'Newsletter subscribers', singular: 'subscriber', newLabel: 'Add subscriber', exportUrl: '/api/admin/export/subscribers',
    columns: [{ key: 'email', label: 'Email', type: 'link' }, { key: 'active', label: 'Active', type: 'toggle' }, { key: 'createdAt', label: 'Subscribed', type: 'date' }],
    defaults: { email: '', active: true }, schema: schemas.subscribers,
  },
}
