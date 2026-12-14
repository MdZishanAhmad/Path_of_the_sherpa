// Form definitions for every editable thing. Field types:
// text textarea richtext image url number bool select icon strings list group heading date readonly
const f = (type) => (name, label, extra = {}) => ({ name, label, type, ...extra })
export const text = f('text'), textarea = f('textarea'), richtext = f('richtext'), image = f('image'), url = f('url')
export const number = f('number'), bool = f('bool'), select = f('select'), strings = f('strings'), icon = f('icon'), date = f('date'), readonly = f('readonly')
export const heading = (label) => ({ type: 'heading', label })
export const list = (name, label, fields, extra = {}) => ({ name, label, type: 'list', fields, ...extra })
export const group = (name, label, fields, extra = {}) => ({ name, label, type: 'group', fields, ...extra })
export const tabs = (label, tabItems) => ({ type: 'tabs', label, tabs: tabItems })

const linkPair = (prefix, label) => [text(`${prefix}Label`, `${label} — button text`, { half: true }), url(`${prefix}Url`, `${label} — link`, { half: true })]
const sectionHead = (eyebrow = true) => [...(eyebrow ? [text('eyebrow', 'Small label above heading')] : []), text('title', 'Heading'), textarea('text', 'Intro text', { rows: 2 })]
const collageFields = [
  image('image', 'Main photo (large)', { half: true }), image('image2', 'Second photo (small, overlapping)', { half: true }),
  text('badgeNumber', 'Gold circle — number', { half: true, placeholder: '10+' }), text('badgeLabel', 'Gold circle — label', { half: true, placeholder: 'Himalayan routes' }),
  text('ratingScore', 'Rating card — score', { half: true, placeholder: '4.9 / 5' }), text('ratingLabel', 'Rating card — label', { half: true, placeholder: 'Traveller rating' }),
]
const ctaGroup = group('cta', 'Call-to-action band (bottom of page)', [text('title', 'Heading line 1', { half: true }), text('sub', 'Heading line 2', { half: true })], { collapsed: true, help: 'Button labels and links are set in Settings → Site' })

// ---- Pages ---------------------------------------------------------------------------------
const seoFields = [heading('Search engines'), text('seoTitle', 'SEO title', { help: 'Shown in browser tabs and Google. Leave blank to use the page title.' }), textarea('seoDescription', 'SEO description', { rows: 2, help: 'About 150 characters.' })]
const heroFields = [heading('Page banner'), text('heroTitle', 'Banner heading'), textarea('heroSub', 'Banner text', { rows: 2 }), image('heroImage', 'Banner image', { help: 'Leave empty to use the default site image.' })]
const homeHeroFields = [
  text('kicker', 'Small line above the heading'),
  text('line1', 'Heading — line 1', { half: true }), text('line2', 'Heading — line 2', { half: true }), text('emphasis', 'Highlighted heading text'),
  textarea('lead', 'Introductory text', { rows: 2 }),
  image('image', 'Fallback background image', { help: 'Used when no slider images are configured.' }),
  list('slides', 'Hero background slides', [
    image('image', 'Slide image'),
    text('caption', 'Image label (optional)'),
  ], { itemLabel: 'caption', itemName: 'Slide', help: 'Add two or more images to rotate the hero background.' }),
  ...linkPair('primary', 'Main button'), ...linkPair('secondary', 'Second button'),
  bool('showScroll', 'Show scroll cue'),
  bool('showFinder', 'Show the trek finder box'),
  text('finderRegion', 'Trek finder: region placeholder', { half: true }), text('finderDifficulty', 'Trek finder: difficulty placeholder', { half: true }), text('finderButton', 'Trek finder: button'),
]

export const homeHeroEditorSchema = [
  heading('Edit the homepage banner shown at the top of your website.'),
  group('data', '', [group('hero', 'Hero content', homeHeroFields)], { flat: true }),
]

const templateData = {
  home: [
    group('hero', 'Hero (top of home page)', homeHeroFields),
    group('signature', 'Signature treks section', [...sectionHead(), text('linkLabel', 'Link text')], { collapsed: true, help: 'The treks shown here are managed under Treks.' }),
    group('about', 'About section (photo collage)', [
      text('eyebrow', 'Small label above heading'), textarea('title', 'Heading', { rows: 2, help: 'Press Enter for a line break.' }), richtext('body', 'Text', { minHeight: 160 }),
      strings('ticks', 'Tick-list points', { addLabel: 'Add point' }), ...collageFields, ...linkPair('button', 'Button'),
    ], { collapsed: true }),
    group('regions', 'Popular regions', [...sectionHead(), text('linkLabel', 'Link text')], { collapsed: true, help: 'The cards come from Regions (tick “show on home page” there).' }),
    group('why', 'Why choose us', [
      text('eyebrow', 'Small label above heading'), textarea('title', 'Heading', { rows: 2 }), textarea('text', 'Intro text', { rows: 2 }),
      image('image', 'Image'), text('label', 'Image label', { half: true }), text('labelSub', 'Image sub-label', { half: true }), ...linkPair('link', 'Link'),
      list('reasons', 'Reasons', [icon('icon', 'Icon', { half: true }), text('title', 'Title', { half: true }), textarea('text', 'Text', { rows: 2 })], { itemLabel: 'title', itemName: 'Reason' }),
    ], { collapsed: true }),
    ctaGroup,
    group('gallery', 'Gallery section', [...sectionHead(), text('linkLabel', 'Link text')], { collapsed: true, help: 'Shows the first 5 photos from Gallery.' }),
    group('reviews', 'Reviews section', [...sectionHead(), text('linkLabel', 'Link text')], { collapsed: true, help: 'Shows reviews marked “show on home page”. Google / TripAdvisor ratings are set in Site settings.' }),
    group('blog', 'Blog section', [...sectionHead(), text('linkLabel', 'Link text')], { collapsed: true, help: 'Shows the 3 newest articles.' }),
    group('faq', 'FAQ section', [...sectionHead(), text('helpTitle', 'Help box title', { half: true }), text('helpText', 'Help box text', { half: true }), text('linkLabel', 'Link text')], { collapsed: true, help: 'Shows FAQs marked “show on home page”.' }),
  ],
  about: [
    group('story', 'Our story (photo collage)', [
      text('eyebrow', 'Small label above heading'), text('title', 'Heading'), richtext('body', 'Story text', { minHeight: 200 }), strings('ticks', 'Tick-list points', { addLabel: 'Add point' }),
      ...collageFields, ...linkPair('button', 'Button'),
    ]),
    group('values', 'Values', [...sectionHead(), list('items', 'Values', [icon('icon', 'Icon', { half: true }), text('title', 'Title', { half: true }), textarea('text', 'Text', { rows: 2 })], { itemLabel: 'title', itemName: 'Value' })], { collapsed: true }),
    group('team', 'Team preview', [...sectionHead(), text('linkLabel', 'Link text')], { collapsed: true, help: 'Shows the first 3 team members.' }),
    group('steps', 'How a trek works', [text('eyebrow', 'Small label above heading'), text('title', 'Heading'), list('items', 'Steps', [text('title', 'Step title'), textarea('text', 'Text', { rows: 2 })], { itemLabel: 'title', itemName: 'Step' })], { collapsed: true }),
    ctaGroup,
  ],
  treks: [
    group('compare', 'Comparison table', sectionHead(), { collapsed: true }),
    group('detail', 'Trek detail pages (shared by every trek)', [
      heading('Shared texts (used on every trek unless that trek has its own)'),
      richtext('foodText', 'Food and meals', { minHeight: 140 }), richtext('accommodationText', 'Accommodation', { minHeight: 140 }), richtext('transportText', 'Transportation', { minHeight: 140 }),
      richtext('permitsText', 'Permits', { minHeight: 120 }), richtext('altitudeText', 'Altitude sickness', { minHeight: 160 }), richtext('safetyText', 'Safety', { minHeight: 140 }), richtext('bestTimeText', 'Best time to trek', { minHeight: 120 }),
      text('whyHeading', 'Heading of “why choose” section'),
      textarea('itineraryNote', 'Note above the itinerary', { rows: 2 }), textarea('priceNote', 'Note under the price list', { rows: 2 }),
      strings('bookPerks', 'Booking card — bullet points', { addLabel: 'Add point' }),
      text('safetyTitle', 'Safety box title'), textarea('safetyText', 'Safety box text', { rows: 2 }), ...linkPair('safetyLink', 'Safety box link'),
      list('extraFaqs', 'FAQs added to every trek', [text('q', 'Question'), textarea('a', 'Answer', { rows: 3 })], { itemLabel: 'q', itemName: 'Question' }),
    ], { collapsed: true }),
    ctaGroup,
  ],
  blog: [
    group('newsletter', 'Newsletter box', [text('title', 'Heading'), textarea('text', 'Text', { rows: 2 })], { collapsed: true }),
    group('sidebarCta', 'Article sidebar box', [text('title', 'Heading'), textarea('text', 'Text', { rows: 2 }), text('buttonLabel', 'Button text')], { collapsed: true }),
  ],
  team: [
    list('pillars', 'Highlights strip', [icon('icon', 'Icon', { half: true }), text('title', 'Title', { half: true }), textarea('text', 'Text', { rows: 2 })], { itemLabel: 'title', itemName: 'Highlight' }),
    group('join', 'Join-us box', [text('title', 'Heading'), textarea('text', 'Text', { rows: 2 }), ...linkPair('button', 'Button')], { collapsed: true }),
    ctaGroup,
  ],
  reviews: [
    group('form', 'Review form', [text('title', 'Heading'), textarea('text', 'Text', { rows: 2 }), textarea('success', 'Message after sending', { rows: 2 })], { collapsed: true }),
    ctaGroup,
  ],
  gallery: [ctaGroup],
  regions: [group('intro', 'Intro heading', sectionHead(), { collapsed: true }), ctaGroup],
  activities: [group('intro', 'Intro heading', sectionHead(), { collapsed: true }), ctaGroup],
  faq: [group('help', 'Help box', [text('title', 'Heading'), textarea('text', 'Text', { rows: 2 })], { collapsed: true }), ctaGroup],
  contact: [group('form', 'Contact form', [text('title', 'Heading'), text('button', 'Button text'), textarea('success', 'Message after sending', { rows: 2 })], { collapsed: true }), heading('Contact details, map and office hours are in Settings → Site.')],
  book: [
    group('form', 'Enquiry form', [text('title', 'Heading'), text('button', 'Button text'), textarea('success', 'Message after sending', { rows: 2 })], { collapsed: true }),
    group('custom', 'Sidebar: custom trek box', [text('title', 'Heading'), textarea('text', 'Text', { rows: 2 })], { collapsed: true }),
    group('next', 'Sidebar: what happens next', [text('title', 'Heading'), strings('steps', 'Steps', { addLabel: 'Add step' })], { collapsed: true }),
    group('talk', 'Sidebar: prefer to talk', [text('title', 'Heading'), strings('perks', 'Bullet points', { addLabel: 'Add point' })], { collapsed: true }),
  ],
  legal: [textarea('note', 'Note at the bottom of the page', { rows: 2 })],
  default: [],
}

// Builds the form for a page. `page` supplies template/system flags.
export function pageSchema(page) {
  const tpl = page?.template || 'default'
  const system = !!page?.system
  const top = [text('title', 'Page name', { help: system ? 'Used in the admin list and breadcrumbs.' : 'Used for the page address and breadcrumbs.' })]
  if (!system) top.push(text('slug', 'Web address (slug)', { half: true, help: 'e.g. “safety-policy” becomes /safety-policy. Leave blank to create from the name.' }), select('template', 'Page type', { options: TEMPLATES, blank: false, half: true }), bool('published', 'Published', { help: 'Untick to hide this page from the website.' }))
  const content = tpl === 'legal' || tpl === 'default' ? [richtext('content', 'Page content', { minHeight: 380 })] : []
  const dataFields = templateData[tpl] || []
  return [
    ...top,
    ...(tpl !== 'home' ? heroFields : []),
    ...content,
    ...(dataFields.length ? [heading(tpl === 'home' ? 'Home page sections' : 'Page sections'), group('data', '', dataFields, { flat: true })] : []),
    ...seoFields,
  ]
}
export const TEMPLATES = [{ value: 'default', label: 'Standard page (rich text)' }, { value: 'legal', label: 'Legal / policy page' }]

// ---- Settings ------------------------------------------------------------------------------
const socialNames = ['Facebook', 'Instagram', 'YouTube', 'X', 'LinkedIn']
export const settingSchemas = {
  site: { title: 'Site settings', intro: 'Brand, contact details, header, footer and defaults used across the whole website.', fields: [] },
}
settingSchemas.site.fields = [
  text('name', 'Business name', { half: true }), text('tagline', 'Tagline', { half: true }),
  image('favicon', 'Favicon (browser tab icon)', { help: 'Square PNG or ICO, at least 64×64 px. Leave empty for the default icon.' }),
  group('logo', 'Logo', [
    image('image', 'Logo image (white/light navbar)', { help: 'Optional. If empty, the text logo below is used.' }),
    image('lightImage', 'White logo image (transparent hero navbar)', { help: 'Shown over the home hero before scrolling. Falls back to the main logo if empty.' }),
    text('line1', 'Text logo — line 1', { half: true }), text('line2', 'Text logo — line 2', { half: true }),
  ]),
  group('whatsappFloat', 'Floating WhatsApp button', [bool('enabled', 'Show the floating WhatsApp button'), text('label', 'Button label', { half: true })], { collapsed: true }),
  group('topbar', 'Top bar (above the menu)', [bool('show', 'Show the top bar'), text('text', 'Text')], { collapsed: true }),
  group('headerCta', 'Header button', [text('label', 'Button text', { half: true }), url('url', 'Link', { half: true })], { collapsed: true }),
  group('contact', 'Contact details', [
    text('email', 'Email', { half: true }), text('phone', 'Phone', { half: true }), text('whatsapp', 'WhatsApp number', { half: true, help: 'Digits with country code, e.g. 9779701234567' }),
    text('address', 'Address', { half: true }), text('hours', 'Office hours'), textarea('mapEmbedUrl', 'Map embed address', { rows: 2, help: 'The src address of a Google Maps or OpenStreetMap embed. Leave empty to hide the map.' }),
    text('notifyEmail', 'Send enquiry notifications to', { help: 'Needs SMTP settings in the .env file. Defaults to the email above.' }),
  ], { collapsed: true }),
  list('socials', 'Social media links', [select('name', 'Network', { options: socialNames, blank: false, half: true }), url('url', 'Address', { half: true })], { itemLabel: 'name', itemName: 'Link' }),
  group('cta', 'Call-to-action band (shown on many pages)', [
    text('eyebrow', 'Small label'), textarea('text', 'Text', { rows: 2 }), image('image', 'Background image'),
    text('primaryLabel', 'Main button text', { half: true }), url('primaryUrl', 'Main button link', { half: true }),
    text('secondaryLabel', 'Second button text', { half: true }), url('secondaryUrl', 'Second button link', { half: true }),
  ], { collapsed: true }),
  group('reviewSources', 'Google & TripAdvisor ratings', [
    group('google', 'Google', [number('rating', 'Rating (out of 5)', { half: true, step: 0.1, min: 0, max: 5 }), number('count', 'Number of reviews', { half: true }), url('url', 'Link to your Google reviews'), image('logo', 'Custom logo (optional)', { help: 'Leave empty to use the standard coloured Google logo.' })], { flat: false }),
    group('tripadvisor', 'TripAdvisor', [number('rating', 'Rating (out of 5)', { half: true, step: 0.1, min: 0, max: 5 }), number('count', 'Number of reviews', { half: true }), url('url', 'Link to your TripAdvisor page'), image('logo', 'Custom logo (optional)', { help: 'Leave empty to use the standard TripAdvisor logo.' })], { flat: false }),
  ], { collapsed: true, help: 'Shown on the home page and the Reviews page. Update these numbers when your ratings change.' }),
  group('images', 'Default images', [image('hero', 'Default banner image'), image('about', 'Footer / about image')], { collapsed: true }),
  group('footer', 'Footer', [
    textarea('about', 'About text', { rows: 3 }),
    text('newsletterEyebrow', 'Newsletter — small label', { half: true }), text('newsletterTitle', 'Newsletter — heading', { half: true }), textarea('newsletterText', 'Newsletter — text', { rows: 2 }),
    text('newsletterButton', 'Newsletter — button', { half: true }), text('newsletterSuccess', 'Newsletter — thank-you message', { half: true }),
    list('badges', 'Trust badges', [icon('icon', 'Icon', { half: true }), text('title', 'Title', { half: true }), text('sub', 'Sub-text')], { itemLabel: 'title', itemName: 'Badge' }),
    text('contactTitle', 'Contact column heading', { half: true }), text('coords', 'Coordinates line', { half: true }),
    text('copyright', 'Copyright text', { half: true }), text('bigMark', 'Large background word', { half: true }),
    list('legalLinks', 'Bottom links', [text('label', 'Label', { half: true }), url('url', 'Link', { half: true })], { itemLabel: 'label', itemName: 'Link' }),
    heading('Footer link columns are edited under Navigation & footer.'),
  ], { collapsed: true }),
  group('seo', 'Search engines (defaults)', [text('titleSuffix', 'Name added to page titles', { half: true }), text('defaultTitle', 'Default title', { half: true }), textarea('defaultDescription', 'Default description', { rows: 2 }), image('ogImage', 'Default sharing image')], { collapsed: true }),
]

settingSchemas.lists = {
  title: 'Lists & categories', intro: 'The options used in filters and drop-downs across the site.',
  fields: [
    strings('difficulties', 'Difficulty levels', { addLabel: 'Add level', help: 'Use the exact names given to treks (e.g. Moderate, Challenging, Strenuous).' }),
    strings('blogCategories', 'Blog categories', { addLabel: 'Add category' }), strings('galleryTags', 'Gallery categories', { addLabel: 'Add category' }),
    strings('experienceLevels', 'Booking form: experience levels', { addLabel: 'Add level' }),
  ],
}
settingSchemas.stats = {
  title: 'Statistics', intro: 'The animated numbers on the About page.',
  fields: [list('items', 'Statistics', [number('n', 'Number', { half: true, step: 0.1 }), text('suffix', 'After number (e.g. + or %)', { half: true }), text('label', 'Label', { half: true }), number('decimals', 'Decimal places', { half: true, min: 0, max: 2 })], { itemLabel: 'label', itemName: 'Statistic' })],
}
settingSchemas.packing = {
  title: 'Packing list', intro: 'Shown on every trek page under “What to pack”.',
  fields: [list('items', 'Packing groups', [text('title', 'Group name'), strings('items', 'Items', { addLabel: 'Add item' })], { itemLabel: 'title', itemName: 'Group' })],
}

// ---- Content types -------------------------------------------------------------------------
export const schemas = {
  treks: [
    tabs('Trek sections', [
      {
        id: 'basics',
        label: 'Basics & Facts',
        fields: [
          heading('Basics'),
          text('name', 'Trek name'),
          text('slug', 'Web address (slug)', { half: true, help: 'Leave blank to create from the name.' }),
          select('region', 'Region', { optionsFrom: 'regions', half: true, blank: false }),
          select('activity', 'Activity', { optionsFrom: 'activities', half: true, blank: false }),
          textarea('tagline', 'Short tagline', { rows: 2 }),
          image('img', 'Main photo'),
          bool('published', 'Published', { half: true }),
          bool('featured', 'Mark as “Most loved”', { half: true }),
          heading('Key facts'),
          text('alt', 'Max altitude (text)', { half: true, placeholder: '5,364 m' }),
          number('maxAltM', 'Max altitude (metres, for sorting)', { half: true }),
          text('days', 'Duration (text)', { half: true, placeholder: '12–14 Days' }),
          number('daysNum', 'Days (number, for filtering)', { half: true }),
          select('diff', 'Difficulty', { optionsFrom: 'difficulties', half: true, blank: false }),
          number('price', 'Price from (USD per person)', { half: true }),
          text('season', 'Best season', { half: true }),
          text('groupSize', 'Group size', { half: true }),
          text('startEnd', 'Start / end', { half: true }),
          text('accommodation', 'Accommodation', { half: true }),
          text('transport', 'Transport'),
        ],
      },
      {
        id: 'overview',
        label: 'Overview & Highlights',
        fields: [
          heading('1 · Introduction'),
          textarea('intro', 'Short introduction', { rows: 3, help: 'Location, duration and main attraction in two or three sentences.' }),
          heading('3 · Overview'),
          richtext('overview', 'Detailed overview', { minHeight: 240 }),
          heading('4 · Highlights'),
          strings('highlights', '5–8 highlights', { addLabel: 'Add highlight' }),
          heading('5 · Why choose this trek?'),
          list('whyChoose', 'Reasons to book', [text('title', 'Title'), textarea('text', 'Text', { rows: 2 })], { itemLabel: 'title', itemName: 'Reason' }),
        ],
      },
      {
        id: 'itinerary',
        label: 'Itinerary & Map',
        fields: [
          heading('6 · Itinerary'),
          list('itinerary', 'Day-by-day itinerary', [number('day', 'Day', { half: true }), text('alt', 'Altitude (e.g. 2,860 m)', { half: true }), text('title', 'Title'), textarea('desc', 'Description', { rows: 3 })], { itemLabel: 'title', itemName: 'Day', addLabel: 'Add day' }),
          heading('7 · Route map & 8 · Elevation profile'),
          image('routeMap', 'Route map image', { help: 'Optional. If empty, a route infographic is drawn from the itinerary. The elevation profile is always drawn from the itinerary altitudes.' }),
          text('routeMapNote', 'Map caption'),
        ],
      },
      {
        id: 'difficulty',
        label: 'Difficulty & Best Time',
        fields: [
          heading('9 · Difficulty'),
          text('diffFitness', 'Fitness needed', { half: true }),
          text('diffWalking', 'Walking hours', { half: true }),
          text('diffTerrain', 'Terrain', { half: true }),
          text('diffAltitude', 'Altitude challenge', { half: true }),
          richtext('difficultyText', 'More about the difficulty', { minHeight: 140 }),
          heading('10 · Best time'),
          strings('bestMonths', 'Best months (3-letter, e.g. Mar)', { addLabel: 'Add month' }),
          richtext('bestTime', 'Seasonal conditions', { minHeight: 140, help: 'Leave empty to use the shared text.' }),
        ],
      },
      {
        id: 'cost',
        label: 'Cost & Inclusions',
        fields: [
          heading('11 · Cost'),
          list('groupPrices', 'Group prices (per person)', [text('size', 'Group size', { half: true, placeholder: '2–4 people' }), number('price', 'Price per person (USD)', { half: true })], { itemLabel: 'size', itemName: 'Price' }),
          number('privatePrice', 'Private trek price (USD per person, 0 = on request)'),
          text('costNote', 'Price note'),
          heading('12 · Cost includes / excludes'),
          strings('includes', 'Price includes', { addLabel: 'Add item' }),
          strings('excludes', 'Not included', { addLabel: 'Add item' }),
        ],
      },
      {
        id: 'logistics',
        label: 'Logistics & Permits',
        fields: [
          heading('13–16 · Accommodation, food, transport, permits (empty = shared text)'),
          richtext('accommodationText', 'Accommodation', { minHeight: 140 }),
          richtext('foodText', 'Food and meals', { minHeight: 140 }),
          richtext('transportText', 'Transportation', { minHeight: 140 }),
          list('permits', 'Permits & fees', [text('name', 'Permit', { half: true }), text('fee', 'Fee', { half: true, placeholder: 'Included / USD 30' }), text('note', 'Note')], { itemLabel: 'name', itemName: 'Permit' }),
          richtext('permitsText', 'Permits — extra text', { minHeight: 100 }),
          heading('17 · Packing list'),
          richtext('packingText', 'Trek-specific packing list', { minHeight: 140, help: 'Leave empty to show the shared packing list (Website → Packing list).' }),
        ],
      },
      {
        id: 'safety',
        label: 'Safety & FAQs',
        fields: [
          heading('18–19 · Altitude sickness & safety (empty = shared text)'),
          richtext('altitudeText', 'Altitude sickness', { minHeight: 140 }),
          richtext('safetyText', 'Safety', { minHeight: 140 }),
          heading('20 · FAQs'),
          list('faqs', 'Trek-specific FAQs', [text('q', 'Question'), textarea('a', 'Answer', { rows: 3 })], { itemLabel: 'q', itemName: 'Question' }),
        ],
      },
      {
        id: 'gallery',
        label: 'Gallery & SEO',
        fields: [
          heading('22 · Gallery'),
          list('gallery', 'Trek photographs', [image('img', 'Photo'), text('caption', 'Caption')], { itemLabel: 'caption', itemName: 'Photo', addLabel: 'Add photo' }),
          ...seoFields,
        ],
      },
    ]),
  ],
  regions: [
    text('name', 'Region name'), text('slug', 'Web address (slug)', { half: true }), text('tagline', 'Tagline', { half: true }), textarea('summary', 'Short summary (cards)', { rows: 2 }),
    image('img', 'Card photo', { half: true }), image('heroImage', 'Page banner photo (optional)', { half: true }), text('maxAlt', 'Max altitude', { half: true, placeholder: '5,545 m' }), text('daysRange', 'Typical duration', { half: true, placeholder: '12–19 days' }),
    richtext('content', 'Page content', { minHeight: 380, help: 'Overview, culture, best season, how to get there… The treks in this region are listed automatically under the text.' }),
    bool('showOnHome', 'Show on the home page', { half: true }), bool('published', 'Published', { half: true }), ...seoFields,
  ],
  activities: [
    text('name', 'Activity name'), text('slug', 'Web address (slug)', { half: true }), icon('icon', 'Icon', { half: true }), text('tagline', 'Tagline'), textarea('summary', 'Short summary (cards)', { rows: 2 }),
    image('img', 'Card photo', { half: true }), image('heroImage', 'Page banner photo (optional)', { half: true }),
    richtext('content', 'Page content', { minHeight: 380, help: 'Treks that use this activity are listed automatically under the text.' }), bool('published', 'Published'), ...seoFields,
  ],
  posts: [
    text('title', 'Title'), text('slug', 'Web address (slug)', { half: true, help: 'Leave blank to create from the title.' }), select('category', 'Category', { optionsFrom: 'blogCategories', half: true, blank: false }),
    text('author', 'Author', { half: true }), date('publishedAt', 'Publish date', { half: true, help: 'Future dates are hidden until then.' }), number('readTime', 'Reading time (minutes)', { half: true }), bool('published', 'Published', { half: true }),
    image('img', 'Cover image'), textarea('excerpt', 'Short summary', { rows: 3 }), richtext('content', 'Article', { minHeight: 420 }), ...seoFields,
  ],
  team: [
    text('name', 'Name'), text('slug', 'Web address (slug)', { half: true }), text('role', 'Role', { half: true }), text('exp', 'Experience', { half: true, placeholder: '15+ years' }), text('specialty', 'Specialty', { half: true }),
    strings('languages', 'Languages', { addLabel: 'Add language' }), strings('certs', 'Certifications', { addLabel: 'Add certification' }),
    textarea('bio', 'Bio', { rows: 4 }), image('photo', 'Photo'), bool('published', 'Published'),
  ],
  reviews: [
    text('name', 'Reviewer name', { half: true }), text('country', 'Country', { half: true }), select('trekSlug', 'Trek', { optionsFrom: 'treks', half: true }),
    select('rating', 'Rating', { options: [{ value: 5, label: '5 stars' }, { value: 4, label: '4 stars' }, { value: 3, label: '3 stars' }, { value: 2, label: '2 stars' }, { value: 1, label: '1 star' }], blank: false, half: true }),
    text('title', 'Title'), textarea('text', 'Review', { rows: 5 }),
    select('status', 'Status', { options: [{ value: 'pending', label: 'Pending approval' }, { value: 'approved', label: 'Approved (visible)' }, { value: 'rejected', label: 'Rejected' }], blank: false, half: true }),
    select('source', 'Where the review came from', { options: [{ value: 'website', label: 'Our website / direct' }, { value: 'google', label: 'Google' }, { value: 'tripadvisor', label: 'TripAdvisor' }], blank: false, half: true }),
    date('createdAt', 'Date', { half: true }), bool('featured', 'Show on the home page'),
  ],
  faqs: [select('groupId', 'Group', { optionsFrom: 'faqGroups', blank: false }), text('question', 'Question'), richtext('answer', 'Answer', { minHeight: 180 }), bool('showOnHome', 'Show on the home page', { half: true }), bool('published', 'Published', { half: true })],
  'faq-groups': [text('name', 'Group name')],
  gallery: [image('img', 'Photo'), text('caption', 'Caption'), select('tag', 'Category', { optionsFrom: 'galleryTags' }), bool('published', 'Published')],
  subscribers: [text('email', 'Email'), bool('active', 'Active')],
  enquiries: [
    readonly('type', 'Type', { half: true }), readonly('createdAt', 'Received', { half: true }), readonly('name', 'Name', { half: true }), readonly('email', 'Email', { half: true }),
    readonly('phone', 'Phone', { half: true }), readonly('country', 'Country', { half: true }), readonly('trekSlug', 'Trek', { half: true }), readonly('startDate', 'Preferred start', { half: true }),
    readonly('groupSize', 'Group size', { half: true }), readonly('experience', 'Experience', { half: true }), readonly('subject', 'Subject'), readonly('message', 'Message'),
    select('status', 'Status', { options: [{ value: 'new', label: 'New' }, { value: 'read', label: 'Read' }, { value: 'replied', label: 'Replied' }, { value: 'archived', label: 'Archived' }], blank: false }),
    textarea('notes', 'Internal notes (only you can see these)', { rows: 3 }),
  ],
}
