// Default content. Used (1) to seed the database the first time and (2) as a fallback so the
// site never breaks if a field is left empty in the admin. Edit real content in /admin.

export const siteDefaults = {
  name: 'Path of the Sherpa',
  tagline: 'Himalayan treks, led by local Sherpas',
  favicon: '',
  logo: { image: '', lightImage: '', line1: 'PATH OF THE', line2: 'SHERPA' },
  whatsappFloat: { enabled: true, label: 'WhatsApp' },
  topbar: { show: true, text: 'Locally owned · Kathmandu, Nepal' },
  contact: {
    email: 'info@pathofthesherpa.com',
    phone: '+977 970-123-4567',
    whatsapp: '9779701234567',
    address: 'Thamel, Kathmandu, Nepal',
    hours: 'Sun – Fri · 9 AM – 6 PM (Nepal time)',
    mapEmbedUrl: 'https://www.openstreetmap.org/export/embed.html?bbox=85.3035%2C27.7105%2C85.3205%2C27.7205&layer=mapnik&marker=27.7154%2C85.3123',
    notifyEmail: '',
  },
  socials: [
    { name: 'Facebook', url: 'https://www.facebook.com/' },
    { name: 'Instagram', url: 'https://www.instagram.com/' },
    { name: 'YouTube', url: 'https://www.youtube.com/' },
    { name: 'X', url: 'https://x.com/' },
  ],
  headerCta: { label: 'Book a trek', url: '/book' },
  cta: {
    eyebrow: 'YOUR NEXT CHAPTER STARTS HERE',
    text: 'Tell us your dates and dreams — our Kathmandu team will shape a route that fits you.',
    primaryLabel: 'Plan my trek', primaryUrl: '/book',
    secondaryLabel: 'Browse treks', secondaryUrl: '/treks',
    image: '/images/himalaya-hero.jpg',
  },
  images: { hero: '/images/himalaya-hero.jpg', about: '/images/himalaya-guides.jpg' },
  footer: {
    about: 'Thoughtful Himalayan treks, led by local Sherpas. Come for the mountains; leave with a deeper connection to Nepal.',
    newsletterEyebrow: 'JOIN THE EXPEDITION',
    newsletterTitle: 'Trail notes, straight to your inbox.',
    newsletterText: 'Seasonal trek updates, route guides and travel tips from our Kathmandu team.',
    newsletterButton: 'Subscribe',
    newsletterSuccess: 'Thank you — you are subscribed.',
    badges: [
      { icon: 'ShieldCheck', title: 'Safety first', sub: 'Daily health checks' },
      { icon: 'Users', title: 'Small groups', sub: 'Personal, flexible pace' },
      { icon: 'Mountain', title: 'Local guides', sub: 'Born in the mountains' },
      { icon: 'HeartHandshake', title: 'Responsible travel', sub: 'Local lodges & people' },
    ],
    contactTitle: 'Base camp',
    coords: 'KATHMANDU · 1,400 m · 27.7172° N, 85.3240° E',
    copyright: 'All rights reserved.',
    bigMark: 'PATH OF THE SHERPA',
    legalLinks: [{ label: 'Privacy policy', url: '/privacy' }, { label: 'Terms & conditions', url: '/terms' }],
  },
  reviewSources: {
    google: { rating: 4.9, count: 0, url: '', logo: '' },
    tripadvisor: { rating: 5, count: 0, url: '', logo: '' },
  },
  seo: {
    titleSuffix: 'Path of the Sherpa',
    defaultTitle: 'Trek Nepal with local Sherpas',
    defaultDescription: 'Small-group Himalayan treks led by local Sherpas. Plan your Nepal trek with our Kathmandu team.',
    ogImage: '',
  },
}

export const listsDefaults = {
  difficulties: ['Moderate', 'Challenging', 'Strenuous'],
  blogCategories: ['Planning', 'Safety', 'Gear', 'Culture'],
  galleryTags: ['Everest', 'Annapurna', 'Langtang', 'Manaslu', 'Dolpo', 'Mustang', 'People'],
  experienceLevels: ['First multi-day trek', 'Some hiking experience', 'Experienced multi-day trekker', 'High-altitude experience'],
}

export const statsDefaults = {
  items: [
    { n: 100, suffix: '+', label: 'Happy trekkers', decimals: 0 },
    { n: 10, suffix: '+', label: 'Himalayan routes', decimals: 0 },
    { n: 4.9, suffix: '', label: 'Guest rating', decimals: 1 },
    { n: 100, suffix: '%', label: 'Local guides', decimals: 0 },
  ],
}

export const packingDefaults = {
  items: [
    { title: 'Clothing', items: ['Waterproof shell jacket and trousers', 'Down jacket (-10°C or warmer rated)', 'Base layers (merino or synthetic)', 'Fleece or insulating mid layer', 'Trekking trousers and shorts', 'Warm hat, sun hat and gloves', 'Quick-dry t-shirts and thermal socks'] },
    { title: 'Equipment', items: ['Broken-in waterproof hiking boots', 'Sleeping bag (−10°C comfort; can be hired)', '30–35 L daypack with rain cover', 'Trekking poles', 'Headlamp with spare batteries', 'Water bottles or hydration bladder (2–3 L)', 'Sunglasses (UV category 4) and sunscreen'] },
    { title: 'Health & extras', items: ['Personal medication and basic first-aid kit', 'Water purification tablets or filter', 'Lip balm with SPF and moisturiser', 'Power bank and plug adapter', 'Cash in Nepali rupees for the trail', 'Photocopies of passport and insurance', 'Travel insurance covering high-altitude evacuation'] },
  ],
}

// ---- Navigation ----------------------------------------------------------------------------
export const menusSeed = [
  {
    key: 'header', title: 'Main menu', location: 'header', order: 0, autoSource: '',
    items: [
      { label: 'Home', url: '/' },
      { label: 'Treks', url: '/treks', autoChildren: 'treks' },
      { label: 'Activities', url: '/activities', autoChildren: 'activities' },
      { label: 'About', url: '/about', children: [
        { label: 'Our story', url: '/about', description: 'Who we are and why we trek' },
        { label: 'Team & guides', url: '/team', description: 'Meet the people on the trail' },
        { label: 'Guest reviews', url: '/reviews', description: 'What trekkers say about us' },
        { label: 'FAQs', url: '/faq', description: 'Answers to common questions' },
      ] },
      { label: 'Blog', url: '/blog' },
      { label: 'Gallery', url: '/gallery' },
      { label: 'Contact', url: '/contact' },
    ],
  },
  {
    key: 'footer-treks', title: 'Popular treks', location: 'footer', order: 1, autoSource: 'treks', items: [],
  },
  {
    key: 'footer-company', title: 'Company', location: 'footer', order: 2, autoSource: '',
    items: [
      { label: 'Our story', url: '/about' }, { label: 'Team & guides', url: '/team' }, { label: 'Guest reviews', url: '/reviews' },
      { label: 'Blog', url: '/blog' }, { label: 'Gallery', url: '/gallery' }, { label: 'Contact', url: '/contact' },
    ],
  },
  {
    key: 'footer-plan', title: 'Plan & prepare', location: 'footer', order: 3, autoSource: '',
    items: [
      { label: 'Book a trek', url: '/book' }, { label: 'FAQs', url: '/faq' },
      { label: 'Altitude guide', url: '/blog/altitude-sickness-guide' },
      { label: 'Packing list', url: '/blog/himalayan-trek-packing-list' },
      { label: 'Best time to trek', url: '/blog/best-time-to-trek-in-nepal' },
    ],
  },
]

// ---- Pages ---------------------------------------------------------------------------------
const cta = (title, sub) => ({ title, sub })

export const pagesSeed = [
  {
    slug: 'home', title: 'Home', template: 'home', system: true,
    seoTitle: 'Trek Nepal with local Sherpas',
    seoDescription: 'Small-group Himalayan treks led by local Sherpas — Everest Base Camp, Annapurna Circuit, Langtang, Manaslu, Dolpo and Mustang. Plan your Nepal trek with our Kathmandu team.',
    data: {
      hero: {
        kicker: 'KATHMANDU · TREKKING & EXPEDITIONS', line1: 'Find your path', line2: 'above the', emphasis: 'clouds.',
        lead: 'Small-group Himalayan journeys, led by local Sherpas who know every turn of the trail.',
        image: '/images/himalaya-hero.jpg',
        slides: [
          { image: '/images/himalaya-hero.jpg', caption: 'Himalayan peaks' },
          { image: '/images/everest-base-camp.jpg', caption: 'Everest trail' },
          { image: '/images/annapurna-circuit.jpg', caption: 'Annapurna Circuit' },
        ],
        primaryLabel: 'Explore treks', primaryUrl: '/treks', secondaryLabel: 'Plan your trek', secondaryUrl: '/book',
        showScroll: true, showFinder: false, finderRegion: 'Anywhere in Nepal', finderDifficulty: 'Any level', finderButton: 'Find my trek',
      },
      signature: { eyebrow: 'SIGNATURE TREKS', title: 'Choose your next trail.', text: 'Handpicked routes, local knowledge and the space to experience Nepal at your own pace.', linkLabel: 'Explore all treks' },
      about: {
        eyebrow: 'ABOUT PATH OF THE SHERPA', title: 'We know these trails.\nWe’d love to share them.',
        body: '<p>Path of the Sherpa is a Nepal trekking company based in Kathmandu. We help travellers explore the Himalayas through classic routes, local perspectives and practical guidance from the first question to the trailhead.</p>',
        ticks: ['Local Kathmandu-based planning', 'Route options for different timeframes', 'Clear preparation advice before you go'],
        image: '/images/everest-base-camp.jpg', image2: '/images/himalaya-guides.jpg',
        badgeNumber: '10+', badgeLabel: 'Himalayan routes', ratingScore: '4.9 / 5', ratingLabel: 'Traveller rating',
        buttonLabel: 'Get to know us', buttonUrl: '/about',
      },
      regions: { eyebrow: 'EXPLORE THE HIMALAYAS', title: 'Popular trekking regions', text: 'Find the landscape, culture and trail that feel right for your Nepal adventure.', linkLabel: 'All regions' },
      why: {
        eyebrow: 'WHY CHOOSE US', title: 'Customer satisfaction comes first.',
        text: 'Thoughtful routes, local expertise and attentive support from your first question to the trail.',
        image: '/images/himalaya-guides.jpg', label: 'Local by nature', labelSub: 'Kathmandu-based trekking team', linkLabel: 'Our story', linkUrl: '/about',
        reasons: [
          { icon: 'MapPinned', title: 'Local Sherpa knowledge', text: 'Trail advice from a Kathmandu-based team with deep roots in Nepal’s mountain communities.' },
          { icon: 'Mountain', title: 'A route that fits you', text: 'Choose a trek around your dates, interests and experience — not a one-size-fits-all itinerary.' },
          { icon: 'ShieldCheck', title: 'Safety first, always', text: 'Built-in acclimatization days, daily health checks and guides trained in high-altitude first aid.' },
          { icon: 'HeartHandshake', title: 'Travel with respect', text: 'Local lodges, fair wages and time to connect with the communities that make each trail special.' },
          { icon: 'Wallet', title: 'Transparent pricing', text: 'A clear upfront breakdown of permits, lodges and guides — no hidden fees or surprises.' },
          { icon: 'Users', title: 'Small, personal groups', text: 'Smaller groups mean a flexible pace, more time with your guide and less impact on the trail.' },
        ],
      },
      cta: cta('The mountains are calling.', 'Let’s find your trail.'),
      gallery: { eyebrow: 'TRAIL MOMENTS', title: 'Moments from the mountains.', text: 'A glimpse of the landscapes and people waiting for you in Nepal.', linkLabel: 'Open the gallery' },
      reviews: { eyebrow: 'TRAVELLER REVIEWS', title: 'What our travellers say', text: 'Real stories from guests who trekked Nepal with our Kathmandu team — on Google, TripAdvisor and direct bookings.', linkLabel: 'Read all reviews' },
      blog: { eyebrow: 'TRAIL NOTES', title: 'Good to know before you go.', text: 'Practical inspiration and advice for your time in the Himalayas.', linkLabel: 'Visit the journal' },
      faq: { eyebrow: 'TREKKING FAQS', title: 'Questions? We’ve got answers.', text: 'Straightforward answers to help you choose a route and feel ready to plan.', helpTitle: 'Still have a question?', helpText: 'Talk directly with our Kathmandu team.', linkLabel: 'See all FAQs' },
    },
  },
  {
    slug: 'about', title: 'About us', template: 'about', system: true,
    heroTitle: 'We know these trails.', heroSub: 'A Kathmandu-based team of local guides sharing the Himalayas the way we love them.', heroImage: '/images/himalaya-guides.jpg',
    seoTitle: 'About us', seoDescription: 'Path of the Sherpa is a Kathmandu-based trekking company. Meet our story, values and the local guides who lead every trek.',
    data: {
      story: {
        eyebrow: 'OUR STORY', title: 'Trekking, the Sherpa way.',
        body: '<p>Path of the Sherpa began with a simple idea: the people who grew up in these mountains make the best guides. We are a Nepal trekking company based in Thamel, Kathmandu, and every journey we organise is shaped by local knowledge — from the trail to the teahouse.</p><p>We believe the best treks are not about ticking off a summit. They are about the mornings in mountain villages, the conversations around the stove and the quiet pride of walking somewhere remarkable at your own pace.</p>',
        ticks: ['Licensed, first-aid-trained guides', 'Clear itineraries and honest advice', 'Permits and logistics handled for you', 'A real person on the other end of every message'],
        image: '/images/everest-base-camp.jpg', image2: '/images/himalaya-guides.jpg',
        badgeNumber: '10+', badgeLabel: 'Himalayan routes', ratingScore: '4.9 / 5', ratingLabel: 'Traveller rating',
        buttonLabel: 'Plan your trek', buttonUrl: '/book',
      },
      values: {
        eyebrow: 'WHAT WE STAND FOR', title: 'Our values', text: 'The principles behind every itinerary we design.',
        items: [
          { icon: 'ShieldCheck', title: 'Safety before summits', text: 'Acclimatization days, daily health checks and the freedom for your guide to change the plan.' },
          { icon: 'HandHeart', title: 'Fair to our crew', text: 'Guides and porters are treated as the professionals they are — fair pay, proper gear and insurance.' },
          { icon: 'Sprout', title: 'Responsible travel', text: 'Local lodges, local food and Leave No Trace habits that keep the mountains healthy.' },
          { icon: 'Users', title: 'Small, personal groups', text: 'Smaller groups mean a more flexible pace, more time with your guide and less impact on the trail.' },
        ],
      },
      team: { eyebrow: 'THE PEOPLE', title: 'Meet the team', text: 'Guides born in the mountains and a planning team that answers every question.', linkLabel: 'Full team profiles' },
      steps: {
        eyebrow: 'HOW A TREK WORKS', title: 'Simple from the start',
        items: [
          { title: 'Enquire', text: 'Tell us your dates, group and experience.' },
          { title: 'Plan', text: 'We design the route, permits and logistics with you.' },
          { title: 'Prepare', text: 'Get packing, fitness and altitude advice.' },
          { title: 'Trek', text: 'Meet your guide in Kathmandu and walk.' },
          { title: 'Celebrate', text: 'Share the story over a farewell dinner.' },
        ],
      },
      cta: cta('Come walk with us.', 'We’d love to show you our mountains.'),
    },
  },
  {
    slug: 'treks', title: 'Treks', template: 'treks', system: true,
    heroTitle: 'Trekking in Nepal', heroSub: 'Six classic and off-the-beaten-path routes, led by local Sherpas. Compare, choose and plan your Himalayan journey.',
    seoTitle: 'Trekking in Nepal — all treks', seoDescription: 'Browse Everest Base Camp, Annapurna Circuit, Langtang, Manaslu, Dolpo and Mustang treks. Compare duration, altitude, difficulty and price.',
    data: {
      compare: { eyebrow: 'AT A GLANCE', title: 'Compare our treks', text: 'Quick facts to help you choose.' },
      detail: {
        itineraryNote: 'A typical schedule. We adjust the pace to the group, weather and conditions — your guide’s decisions always put safety first.',
        priceNote: 'Prices are per person based on a small group and may change with group size, season and flight costs.',
        bookPerks: ['Licensed local guide', 'Small groups, flexible dates', 'Permits and logistics handled for you'],
        safetyTitle: 'Altitude & safety',
        safetyText: 'Our itineraries include acclimatization days and daily health checks. Read our guide to altitude sickness before you go.',
        safetyLinkLabel: 'Read the altitude guide', safetyLinkUrl: '/blog/altitude-sickness-guide',
        whyHeading: 'Why choose this trek?',
        foodText: '<p>Breakfast, lunch and dinner are included on the trail and served at your teahouse or lodge. Menus are simple and hearty — dal bhat (rice, lentils and vegetables, with free refills), noodles, momos, soups, eggs, porridge, pasta and potatoes. In Kathmandu, welcome and farewell dinners are on us; other meals are at your choice.</p><p>Drink plenty of boiled or filtered water, ginger or garlic tea and hot lemon. Bottled drinks, alcohol and snacks are extra and get pricier with altitude.</p>',
        accommodationText: '<p>In Kathmandu you stay in a comfortable 3-star hotel with breakfast (upgrades available). On the trail you sleep in family-run teahouses — simple twin rooms with a shared bathroom, a warm dining room and spectacular views. Rooms are not heated, so bring a good sleeping bag (we can lend one).</p>',
        transportText: '<p>Airport pickups and drop-offs, hotel transfers and any road transport to and from the trailhead are arranged by us in private vehicles. Where the route uses a domestic flight, the ticket is included in the group price unless noted otherwise.</p>',
        permitsText: '<p>We arrange all permits and entry fees before you start and include them in your price. Please send us a clear photo of your passport and two passport-size photos when you book.</p>',
        altitudeText: '<p>Altitude sickness (AMS) can affect anyone above about 2,500 m, regardless of fitness. Early symptoms are headache, nausea, dizziness, poor sleep and loss of appetite.</p><p><b>Prevention:</b> climb slowly, follow the planned acclimatization days, drink 3–4 litres of fluids a day, avoid alcohol, and tell your guide how you feel — always. <b>If symptoms get worse, you descend.</b> Your guide checks oxygen levels and health every day.</p>',
        safetyText: '<p>Every group is led by a licensed, first-aid-trained guide who checks the group’s health daily and can change the plan at any time. We carry a first-aid kit and keep in touch with our Kathmandu office. In an emergency we arrange evacuation, including helicopter rescue, which must be covered by your travel insurance.</p>',
        bestTimeText: '<p>Nepal’s two main trekking seasons are <b>spring (March–May)</b>, with blooming rhododendrons and warm days, and <b>autumn (late September–November)</b>, with the clearest skies and most stable weather. Winter is colder but quiet; the monsoon (June–August) brings rain and leeches at lower altitudes.</p>',
        extraFaqs: [
          { q: 'Can this trek be customised?', a: 'Yes. We can adjust the length, add extra acclimatization days or combine it with another region. Tell us your plans when you enquire.' },
          { q: 'How do I book this trek?', a: 'Use the Book Now button to send us your dates and group size. We will confirm availability, send a detailed quote and explain the booking steps.' },
        ],
      },
      cta: cta('Not sure which trek is right?', 'Tell us your dates — we’ll suggest a route.'),
    },
  },
  {
    slug: 'regions', title: 'Regions', template: 'regions', system: true,
    heroTitle: 'Trekking regions of Nepal', heroSub: 'From the Everest Himalaya to the hidden valleys of Dolpo — choose a landscape, then choose your trail.',
    seoTitle: 'Trekking regions in Nepal', seoDescription: 'Explore Nepal’s trekking regions: Everest, Annapurna, Langtang, Manaslu, Dolpo and Mustang. Routes, best seasons and local culture.',
    data: { intro: { eyebrow: 'EXPLORE THE HIMALAYAS', title: 'Pick a region', text: 'Each region has its own scenery, culture and character.' }, cta: cta('Not sure which region?', 'We’ll help you choose.') },
  },
  {
    slug: 'activities', title: 'Activities', template: 'activities', system: true,
    heroTitle: 'Activities & experiences', heroSub: 'Treks, climbs, culture and scenic flights — all organised by our Kathmandu team.',
    seoTitle: 'Activities in Nepal', seoDescription: 'Trekking, peak climbing, cultural tours, helicopter flights and more in Nepal, organised by Path of the Sherpa.',
    data: { intro: { eyebrow: 'THINGS TO DO', title: 'Choose your adventure', text: 'Combine activities into one trip — just ask.' }, cta: cta('Have something in mind?', 'Let’s plan it together.') },
  },
  {
    slug: 'blog', title: 'Blog', template: 'blog', system: true,
    heroTitle: 'Trail Notes', heroSub: 'Travel tips, safety advice and stories from the Himalayas.',
    seoTitle: 'Trekking Blog', seoDescription: 'Practical trekking advice for Nepal: best seasons, altitude safety, packing lists, teahouse life and more from our Kathmandu team.',
    data: { newsletter: { title: 'Subscribe to our newsletter', text: 'Get the latest trekking tips and seasonal updates.' }, sidebarCta: { title: 'Plan your trek', text: 'Talk to our Kathmandu team about routes, dates and preparation.', buttonLabel: 'Book a trek' } },
  },
  {
    slug: 'team', title: 'Team & guides', template: 'team', system: true,
    heroTitle: 'Meet our team', heroSub: 'The people who will plan, guide and look after you from Kathmandu to the high passes.',
    seoTitle: 'Team & guides', seoDescription: 'Meet the licensed local guides and trek coordinators of Path of the Sherpa — born in the Himalaya and trained in high-altitude safety.',
    data: {
      pillars: [
        { icon: 'ShieldCheck', title: 'Licensed & trained', text: 'Government-licensed guides with first-aid and altitude training.' },
        { icon: 'Heart', title: 'Born in the mountains', text: 'Local knowledge of trails, weather, villages and culture.' },
        { icon: 'Award', title: 'Years on the trail', text: 'Experience across Everest, Annapurna, Langtang and beyond.' },
      ],
      join: { title: 'Want to guide or work with us?', text: 'We’re always happy to hear from experienced guides, porters and hospitality partners across Nepal.', buttonLabel: 'Get in touch', buttonUrl: '/contact' },
      cta: cta('Ready to meet your guide?', 'Let’s plan your trek.'),
    },
  },
  {
    slug: 'reviews', title: 'Guest reviews', template: 'reviews', system: true,
    heroTitle: 'Guest reviews', heroSub: 'Honest words from the people who have walked with us.',
    seoTitle: 'Guest reviews', seoDescription: 'Read what trekkers say about trekking Nepal with Path of the Sherpa — Everest, Annapurna, Langtang, Manaslu, Dolpo and Mustang.',
    data: { form: { title: 'Share your experience', text: 'Trekked with us? Tell future guests what it was really like.', success: 'Thank you! Your review has been sent and will appear once our team has approved it.' }, cta: cta('Write your own story.', 'Join us on the trail.') },
  },
  {
    slug: 'gallery', title: 'Gallery', template: 'gallery', system: true,
    heroTitle: 'Our gallery', heroSub: 'Explore the beauty of Nepal through our lens.',
    seoTitle: 'Photo gallery', seoDescription: 'Photos from the Nepal Himalayas — Everest, Annapurna, Langtang, Manaslu, Dolpo and Mustang.',
    data: { cta: cta('See it for yourself.', 'Let’s plan your trek.') },
  },
  {
    slug: 'faq', title: 'FAQs', template: 'faq', system: true,
    heroTitle: 'Frequently asked questions', heroSub: 'Everything you need to know before you book.',
    seoTitle: 'FAQs', seoDescription: 'Answers to common questions about trekking in Nepal: booking, fitness, packing, accommodation, altitude and safety.',
    data: { help: { title: 'Can’t find your answer?', text: 'Send us a message and we’ll reply within one business day.' }, cta: cta('The mountains are calling.', 'Let’s find your trail.') },
  },
  {
    slug: 'contact', title: 'Contact', template: 'contact', system: true,
    heroTitle: 'Get in touch', heroSub: 'Questions about a route, dates or preparation? We’d love to hear from you.',
    seoTitle: 'Contact us', seoDescription: 'Contact Path of the Sherpa in Thamel, Kathmandu. Call, WhatsApp or email our team to plan your Nepal trek.',
    data: { form: { title: 'Send us a message', button: 'Send message', success: 'Thank you — your message has been sent. We reply within one business day.' } },
  },
  {
    slug: 'book', title: 'Book a trek', template: 'book', system: true,
    heroTitle: 'Plan your trek', heroSub: 'Tell us what you have in mind. We’ll reply with an itinerary and a quote — no obligation.',
    seoTitle: 'Book a trek', seoDescription: 'Send an enquiry to plan your Nepal trek with Path of the Sherpa. Tell us your dates, group size and experience — we’ll reply with an itinerary and quote.',
    data: {
      form: { title: 'Trek enquiry', button: 'Send enquiry', success: 'Thank you — your enquiry has been sent. We reply within one business day.' },
      custom: { title: 'Custom trek', text: 'Not sure yet? Tell us your dates and interests and we’ll suggest the best route.' },
      next: { title: 'What happens next', steps: ['We reply within one business day.', 'We share a draft itinerary and quote.', 'We fine-tune it with you before you decide.'] },
      talk: { title: 'Prefer to talk?', perks: ['Licensed local guides', 'Honest, no-pressure advice'] },
    },
  },
  {
    slug: 'privacy', title: 'Privacy policy', template: 'legal', system: true,
    heroTitle: 'Privacy policy', heroSub: 'Last updated: December 2026',
    seoTitle: 'Privacy policy', seoDescription: 'Privacy policy for Path of the Sherpa.',
    content: '<h2>Information we collect</h2><p>When you contact us or send a trek enquiry we receive the details you choose to give us, such as your name, email address, phone number, travel dates and message.</p><h2>How we use it</h2><p>We use your details to reply to enquiries, plan and run your trek, and — only if you ask — send you trekking tips and updates. We do not sell your personal data.</p><h2>Cookies and storage</h2><p>We do not use advertising cookies. If we add analytics, we will update this page.</p><h2>Sharing</h2><p>We share information only with partners needed to deliver your trip (for example lodges, domestic airlines and permit offices) and when required by law.</p><h2>Your rights</h2><p>You can ask us to access, correct or delete your information at any time by emailing info@pathofthesherpa.com.</p>',
    data: { note: 'This is a general template. Please have it reviewed to match your registered business details and local requirements.' },
  },
  {
    slug: 'terms', title: 'Terms & conditions', template: 'legal', system: true,
    heroTitle: 'Terms & conditions', heroSub: 'Last updated: December 2026',
    seoTitle: 'Terms & conditions', seoDescription: 'Terms & conditions for Path of the Sherpa.',
    content: '<h2>Bookings</h2><p>A trek is confirmed once we have agreed the itinerary and price with you in writing and received any deposit requested. We will confirm deposit, payment and cancellation terms before you pay.</p><h2>Prices</h2><p>Prices shown on this website are per person, are a guide only and may change with group size, season and third-party costs. Your written quote is the price that applies.</p><h2>Insurance</h2><p>All trekkers must hold travel insurance that covers trekking to the maximum altitude of their trek and emergency helicopter evacuation.</p><h2>Itinerary changes</h2><p>Weather, flight schedules, trail conditions and safety decisions can require changes to the itinerary. Your guide has final authority on safety matters.</p><h2>Health and fitness</h2><p>Trekking at altitude carries inherent risks. You are responsible for your own fitness and for telling us about relevant medical conditions.</p><h2>Contact</h2><p>Questions about these terms? Email info@pathofthesherpa.com.</p>',
    data: { note: 'This is a general template. Please have it reviewed to match your registered business details and local requirements.' },
  },
]
