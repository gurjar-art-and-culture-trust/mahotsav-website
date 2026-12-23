/**
 * Page copy. Every string here is quoted from the source named next to it:
 *   GM    = https://gurjarmahotsav.com/
 *   TRUST = https://gurjarartandculturetrust.com/
 *   YT    = https://www.youtube.com/@gurjarmahotsav_
 * Interface labels (menu, "Dates", "Days" …) are the only exceptions.
 */
export const SOURCES = {
  GM: 'https://gurjarmahotsav.com/',
  TRUST: 'https://gurjarartandculturetrust.com/',
  YT: 'https://www.youtube.com/@gurjarmahotsav_',
} as const;

export const EVENT = {
  /** 25 Dec 2026, 10:00 IST, to 27 Dec 2026, 19:00 IST */
  start: '2026-12-25T10:00:00+05:30',
  end: '2026-12-27T19:00:00+05:30',
  dates: '25, 26 & 27 December 2026',
  hours: '10:00 AM – 7:00 PM',
  hoursAllDays: '10:00 AM – 7:00 PM · All Three Days',
  venueShort: 'Surajkund Mela Ground, Faridabad',
  venue: 'Surajkund Mela Ground, Faridabad, Haryana, India',
  organiser: 'Gurjar Art & Culture Trust',
  email: 'gurjarmahotsav@gmail.com',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Surajkund+Mela+Ground+Faridabad',
  mapEmbedUrl: 'https://www.google.com/maps?q=Surajkund+Ground,+Faridabad&z=17&output=embed',
} as const;

export const META = {
  title: 'Gurjar Mahotsav 2026 | Gurjar Art & Culture Trust',
  // GM <meta name="description">
  description:
    'Gurjar Mahotsav 2026 — 25, 26 & 27 December at Surajkund Mela Ground, Faridabad. A celebration of Gurjar art, culture, history and heritage.',
} as const;

export const HERO = {
  kicker: 'Gurjar Art & Culture Trust Presents', // GM
  titleHi: ['गुर्जर', 'महोत्सव'],
  year: '2026',
  /** Hindi tagline under the name: "a festival of unity". */
  taglineHi: 'एकता का उत्सव',
  lede: 'A spectacular celebration of Gurjar art, culture, history and heritage. Three days bringing together communities, traditions, folk expressions, education, enterprise and the spirit of unity.', // GM
  primary: 'Explore the Festival', // GM
  secondary: 'Discover Our Story', // GM
  /** The secondary button's label on phones, where both buttons share one line. */
  secondaryShort: 'Our Story',
  tagline: 'Our Culture · Our Identity · Our Pride', // GM
} as const;

export const COUNTDOWN = {
  label: 'Countdown to the Mahotsav',
  units: ['Days', 'Hours', 'Minutes', 'Seconds'],
} as const;

export const ABOUT = {
  kicker: 'Roots & Legacy', // GM
  kickerHi: 'संस्कृति · विरासत · गौरव', // GM
  title: 'What is Gurjar Mahotsav?', // GM
  subtitle: ['A Community of Pride.', 'A Heritage to Celebrate.'], // GM
  /* One short paragraph, cut down from the GM text, as the organisers asked: less text, more festival. */
  lead: 'A celebration that brings the Gurjar community together and shares its art and crafts, dress and dishes, dance and dialect with the world.', // GM
  organiser: { label: 'Organised by', name: 'Gurjar Art & Culture Trust' }, // GM
  /* Editions: 2022 and 2023 on the Trust's events page, GM'24 on the Mahotsav Instagram, 2025 in the event media. */
  since: { label: 'Celebrating since', years: ['2022', '2023', '2024', '2025', '2026'] },
  /* 12 s of the folk-dance reel from Mahotsav 2025 (event media, the Trust's Instagram), muted and looped. */
  video: {
    src: '/video/mahotsav-2025-folk-dance.mp4',
    poster: '/video/mahotsav-2025-folk-dance.jpg',
    caption: 'Folk dance on the main stage, Mahotsav 2025',
    label: 'Video: a dancer in an orange ghagra and navy odhni performs a folk dance on the Gurjar Mahotsav 2025 stage',
  },
  /* The reel wall behind the section: 8 s cuts of the Trust's Mahotsav 2025 Instagram reels (event media,
     sources.json), three columns drifting past. The folk-dance film above sits in the middle column. */
  reels: {
    caption: 'Reels from Mahotsav 2025',
    pause: 'Pause the reels',
    play: 'Play the reels',
    columns: [
      [
        { src: '/video/reels/women-dance.mp4', poster: '/video/reels/women-dance.jpg', tag: 'Women’s folk dance' },
        { src: '/video/reels/men-dance.mp4', poster: '/video/reels/men-dance.jpg', tag: 'Men’s group dance' },
      ],
      [
        { src: '/video/mahotsav-2025-folk-dance.mp4', poster: '/video/mahotsav-2025-folk-dance.jpg', tag: 'Folk dance, main stage' },
        { src: '/video/reels/bindu-dara-singh.mp4', poster: '/video/reels/bindu-dara-singh.jpg', tag: 'Bindu Dara Singh' },
      ],
      [
        { src: '/video/reels/turban-dance.mp4', poster: '/video/reels/turban-dance.jpg', tag: 'Pagdi dance' },
        { src: '/video/reels/sherry-singh-bhati.mp4', poster: '/video/reels/sherry-singh-bhati.jpg', tag: 'Sherry Singh Bhati' },
      ],
    ],
  },
  stats: [
    { value: 15, prefix: '', suffix: ' Lakh+', label: 'Visitors & community reach', big: true },
    { value: 13, prefix: '', suffix: '+', label: 'Regional cultures showcased' },
    { value: 3, prefix: '', suffix: ' Days', label: 'Of culture & celebration' },
  ],
} as const;

/** Speakers and organisers of 2026, from speakers-2026 (the Mahotsav's Instagram announcements). */
export const PEOPLE = {
  speakers: {
    kicker: 'Voices of 2026',
    kickerHi: 'वक्ता',
    title: 'Key Speakers',
    lead: 'Leaders, achievers and artists from across the Gurjar community take the Mahotsav stages this year.',
    all: 'View all',
    allLabel: 'View all speakers and artists',
    facesLabel: 'More speakers and artists, one from each category',
    railsLabel: 'Key speakers of 2026',
    pageTitle: 'Speakers & Artists',
    pageLead: 'Everyone announced for Gurjar Mahotsav 2026, grouped by what they do. Tap a category to jump to it.',
  },
  organisers: {
    kicker: 'The people behind it',
    kickerHi: 'आयोजक',
    title: 'Organisers',
    lead: 'Gurjar Art & Culture Trust and Team Gurjar Mahotsav, who plan, build and run the three days.',
    all: 'View all',
    allLabel: 'View all organisers',
    railLabel: 'The organising team, as festival passes',
    pass: 'Organiser pass · 2026',
    passWhen: '25–27 Dec · Surajkund',
    pageTitle: 'Organisers',
    pageLead: 'The Trust and the team that put Gurjar Mahotsav 2026 together.',
    leadsTitle: 'Leadership',
    teamTitle: 'Team Gurjar Mahotsav',
  },
} as const;

export const SECTIONS = {
  programme: {
    // Design canvas (design-ui); the note keeps GM's disclaimer.
    kicker: 'Festival programme · कार्यक्रम',
    title: 'Three days. Endless experiences.',
    lead: 'Pick a day to see what is happening, hour by hour.',
    note: '*Indicative programme. Final stage-wise timings and performers will be announced by the organisers.',
  },
  legacy: {
    kicker: 'गुर्जर ब्लॉग्स', // TRUST
    title: 'हमारी विरासत, हमारी कहानियाँ', // TRUST
    nowTitle: 'Gurjar Mahotsav 2026',
  },
  gallery: {
    kicker: 'Glimpses of Our Heritage', // GM
    title: 'Moments That Bring Us Together.', // GM
    lead: 'Celebrating the colours, people, performances and traditions of Gurjar culture.', // GM
    note: 'Images are displayed without retouching, filters or face alteration.', // GM
    all: 'View all photos',
    open: 'Open photo',
    prev: 'Previous photo',
    next: 'Next photo',
    close: 'Close',
  },
  news: {
    kicker: 'In the News', // GM
    title: 'Stories That Travel Beyond the Festival.', // GM
    lead: 'Selected coverage and updates related to Gurjar Mahotsav and the Trust.', // GM
    all: 'All news & clippings',
    pageTitle: 'News & Clippings',
    pageLead: 'Newspaper clippings kept by Gurjar Art & Culture Trust, and stories about the Mahotsav on other sites, newest first.',
    clipping: 'View clipping',
    article: 'Read on',
    video: 'Watch on',
    original: 'See it on the Trust website',
    clippingsTitle: 'Newspaper clippings',
    onlineTitle: 'Online coverage',
  },
  join: {
    // GM title as on the reference site; a shorter lead and two buttons (client, 2026-12-22)
    kicker: 'Be Part of the Celebration',
    title: 'Bring Your Family. Celebrate Your Roots.',
    lead: 'Come as a visitor, volunteer, artist, exhibitor or partner.',
    actions: [
      { label: 'Register Now', href: '/register', primary: true, arrow: true },
      {
        label: 'Event Enquiry',
        href: 'mailto:gurjarmahotsav@gmail.com?subject=Gurjar%20Mahotsav%202026%20Enquiry',
        enquiry: true,
      },
      { label: 'Support the Trust', href: '/donate' },
    ],
  },
  location: {
    kicker: 'Find Us at Surajkund', // GM
    title: 'Meet Us Where Heritage Comes Alive.', // GM
    lead: 'Join us at the Surajkund Mela Ground in Faridabad, Haryana, for three days of culture and community.', // GM
    button: 'Get Directions', // GM
    contactTitle: 'Contact details', // UI
    mapTitle: 'Find the ground', // UI
    formTitle: 'Register your interest', // UI
    formLead: 'Leave your name and number, and the team will call you back.', // UI
    formButton: 'Register', // UI
  },
  /* The enquiry pop-up: kicker and title are the Join section's own words; the rest are plain form labels. */
  enquiry: {
    kicker: 'Be Part of the Celebration', // GM
    title: 'Event Enquiry', // GM (button label)
    lead: 'Tell us a little about yourself and the team will get back to you.', // UI
    button: 'Send Enquiry', // UI
    required: 'Fields marked * are required.', // UI
    sent: 'Thank you. Your enquiry has been sent, and we will get back to you soon.', // UI
    failed: 'Sorry, your enquiry could not be sent. Please try again, or email us directly.', // UI
  },
  /* The page /join: the full form that "Join the Mahotsav" opens. */
  joinPage: {
    kicker: 'Be Part of the Celebration', // GM
    kickerHi: 'जुड़िए',
    title: 'Join Gurjar Mahotsav 2026', // UI
    lead: 'Come as a visitor, volunteer, artist, exhibitor, institution or partner. Tell us how you would like to take part and the team will get back to you.', // UI
    roleTitle: 'I would like to join as', // UI
    roleHint: 'Pick the one that fits you best.', // UI
    roles: {
      Visitor: 'Come with family and friends',
      Volunteer: 'Help run the three days',
      Artist: 'Perform or show your art',
      Exhibitor: 'Set up a stall or display',
      Institution: 'School, college or organisation',
      Partner: 'Support or sponsor the Mahotsav',
      'General enquiry': 'Anything else you want to ask',
    },
    detailsTitle: 'Your details', // UI
    button: 'Send my details', // UI
    nextTitle: 'What happens next', // UI
    next: [
      'Fill in the form with how you would like to join.',
      'The Mahotsav team reads every entry and writes back to you.',
      'Meet us at Surajkund Mela Ground on 25, 26 & 27 December.',
    ],
    askTitle: 'Rather write to us?', // UI
  },
} as const;

export const TRUST = {
  name: 'Gurjar Art & Culture Trust', // GM footer
  tag: 'Preserving and Promoting Gurjar Heritage', // GM footer
  about: 'A platform dedicated to preserving Gurjar history, culture, art and traditions, and strengthening community unity and identity.', // GM footer
  emails: ['info@gurjarartandculturetrust.com', 'bidhuridiwakar@gmail.com'],
  phones: [
    { label: '+91 99119 90031', tel: '+919911990031' },
    { label: '+91 98119 90031', tel: '+919811990031' },
  ],
  address: '1023 B, Bazar Mohalla, Tughlakabad, New Delhi – 110044',
  donate: '/donate',
  website: 'https://gurjarartandculturetrust.com/',
} as const;

/** Credit in the footer, as the user asked. */
export const TECH_PARTNER = {
  label: 'Technology partner',
  name: 'Softles Labs',
  href: 'https://www.softles.in/',
} as const;

export const NAV = [
  { href: '#about', label: 'About' },
  { href: '#schedule', label: 'Highlights' },
  { href: '#speakers', label: 'Speakers' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#location', label: 'Location' },
] as const;

export const FOOTER_NAV = [
  { href: '#about', label: 'About the Mahotsav' },
  { href: '#schedule', label: 'Festival Highlights' },
  { href: '/speakers', label: 'Speakers & Artists' },
  { href: '/organisers', label: 'Organisers' },
  { href: '/news', label: 'News & Clippings' },
  { href: '#gallery', label: 'Gallery' },
  { href: '/register', label: 'Register' },
  { href: '/help-desk', label: 'Help Desk' },
  { href: '/feedback', label: 'Feedback' },
  { href: '/donate', label: 'Donate / Support' },
] as const;

/** The site's main call to action: the header button and the 2026 step of the Legacy timeline. */
export const MAIN_CTA = { label: 'Register Now', href: '/register' } as const;
