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
  titleEn: 'Gurjar Mahotsav',
  subtitle: '2026 · The Grand Cultural Celebration', // GM
  lede: 'A spectacular celebration of Gurjar art, culture, history and heritage. Three days bringing together communities, traditions, folk expressions, education, enterprise and the spirit of unity.', // GM
  primary: 'Explore the Festival', // GM
  secondary: 'Discover Our Story', // GM
  /** The secondary button's label on phones, where both buttons share one line. */
  secondaryShort: 'Our Story',
  tagline: 'Our Culture · Our Identity · Our Pride', // GM
} as const;

export const COUNTDOWN = {
  label: 'The Countdown to Gurjar Mahotsav', // GM
  year: '2026',
} as const;

export const ABOUT = {
  kicker: 'Roots & Legacy', // GM
  kickerHi: 'संस्कृति · विरासत · गौरव', // GM
  title: 'What is Gurjar Mahotsav?', // GM
  subtitle: ['A Community of Pride.', 'A Heritage to Celebrate.'], // GM
  paragraphs: [
    'Gurjar Mahotsav is a cultural platform created to bring the Gurjar community together and introduce its rich traditions, history, art and way of life to a wider audience. It celebrates the authentic art and artisanship, crafts and culture, dress and dishes, dance and dialect, trade and traditions of Gurjars.',
    'Organised by Gurjar Art & Culture Trust, the Mahotsav aims to strengthen community identity, encourage participation across generations and create meaningful opportunities in culture, education, history, medical education and manufacturing.',
  ],
  points: [
    'Showcase Gurjar culture, folk music, dance, cuisine and attire',
    'Preserve history, traditions and stories for future generations',
    'Promote unity, learning, entrepreneurship and social participation',
    'Build a platform for artists, students, professionals and businesses',
  ],
  link: 'About the Trust', // GM
  /* Editions: 2022 and 2023 on the Trust's events page, GM'24 on the Mahotsav Instagram, 2025 in the event media. */
  since: { label: 'Celebrating since', years: ['2022', '2023', '2024', '2025', '2026'] },
  photo: {
    image: 'photos/gm25-avenue.jpg',
    alt: 'Visitors fill the decorated avenue at Gurjar Mahotsav 2025, under strings of coloured buntings and the festival banner',
  },
  stats: [
    { value: 15, prefix: '', suffix: ' Lakh+', label: 'Visitors & community reach', big: true },
    { value: 13, prefix: '', suffix: '+', label: 'Regional cultures showcased' },
    { value: 3, prefix: '', suffix: ' Days', label: 'Of culture & celebration' },
    { value: 1, prefix: '', suffix: ' Legacy', label: 'Shared heritage & identity', static: true },
  ],
  purpose: {
    // TRUST about page
    title: 'हमारा उद्देश्य',
    text: 'गुर्जर आर्ट एंड कल्चर ट्रस्ट एक ऐसा संगठन है जो गुर्जर समुदाय की समृद्ध विरासत, इतिहास और संस्कृति को संरक्षित करने और अगली पीढ़ियों तक पहुंचाने के लिए समर्पित है। हमारा मुख्य उद्देश्य गुर्जर समुदाय के गौरव, एकता और पहचान का प्रतीक बनना है, जिससे गुर्जर समुदाय एक सशक्त और संगठित इकाई के रूप में उभरे।',
    cite: 'गुर्जर आर्ट एंड कल्चर ट्रस्ट',
  },
} as const;

/** Speakers and organisers of 2026, from speakers-2026 (the Mahotsav's Instagram announcements). */
export const PEOPLE = {
  speakers: {
    kicker: 'Voices of 2026',
    kickerHi: 'वक्ता',
    title: 'Key Speakers',
    lead: 'Leaders, achievers and artists from across the Gurjar community take the Mahotsav stages this year.',
    all: 'See all speakers & artists',
    facesLabel: 'More speakers and artists, one from each category',
    pageTitle: 'Speakers & Artists',
    pageLead: 'Everyone announced for Gurjar Mahotsav 2026, grouped by what they do. Tap a category to jump to it.',
  },
  organisers: {
    kicker: 'The people behind it',
    kickerHi: 'आयोजक',
    title: 'Organisers',
    lead: 'Gurjar Art & Culture Trust and Team Gurjar Mahotsav, who plan, build and run the three days.',
    all: 'Meet the full team',
    pageTitle: 'Organisers',
    pageLead: 'The Trust and the team that put Gurjar Mahotsav 2026 together.',
    leadsTitle: 'Leadership',
    teamTitle: 'Team Gurjar Mahotsav',
  },
} as const;

export const SECTIONS = {
  moments: {
    kicker: 'Relive the Celebration', // GM
    title: 'Gurjar Mahotsav · Official Moments', // GM
    lead: 'Original event footage from the Gurjar Mahotsav channel.', // GM
    signOff: 'जय गुर्जर समाज – जय गुर्जर संस्कृति', // YT
  },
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
    // GM, section and buttons as on the reference site
    kicker: 'Be Part of the Celebration',
    title: 'Bring Your Family. Celebrate Your Roots.',
    lead: 'Participate in Gurjar Mahotsav 2026 as a visitor, volunteer, artist, exhibitor, institution or partner. Be part of a platform that celebrates our identity and shares our heritage with the world.',
    actions: [
      {
        label: 'Event Enquiry',
        href: 'mailto:gurjarmahotsav@gmail.com?subject=Gurjar%20Mahotsav%202026%20Enquiry',
        primary: true,
        arrow: true,
        enquiry: true,
      },
      { label: 'Trust Website', href: 'https://gurjarartandculturetrust.com/', arrow: true },
      { label: 'Support the Trust', href: 'https://gurjarartandculturetrust.com/donateQR.html' },
    ],
  },
  location: {
    kicker: 'Find Us at Surajkund', // GM
    title: 'Meet Us Where Heritage Comes Alive.', // GM
    lead: 'Join us at the Surajkund Mela Ground in Faridabad, Haryana, for three days of culture and community.', // GM
    button: 'Get Directions', // GM
  },
  /* The enquiry pop-up: kicker and title are the Join section's own words; the rest are plain form labels. */
  enquiry: {
    kicker: 'Be Part of the Celebration', // GM
    title: 'Event Enquiry', // GM (button label)
    lead: 'Tell us a little about yourself and the team will get back to you.', // UI
    button: 'Send Enquiry', // UI
    sent: 'Thank you. Your enquiry has been sent, and we will get back to you soon.', // UI
    failed: 'Sorry, your enquiry could not be sent. Please try again, or email us directly.', // UI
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
  donate: 'https://gurjarartandculturetrust.com/donateQR.html',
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
  { href: '#news', label: 'News' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#location', label: 'Location' },
] as const;

export const FOOTER_NAV = [
  { href: '#about', label: 'About the Mahotsav' },
  { href: '#schedule', label: 'Festival Highlights' },
  { href: '/speakers', label: 'Speakers & Artists' },
  { href: '/organisers', label: 'Organisers' },
  { href: '/news', label: 'News & Clippings' },
  { href: '#news', label: 'News & Media' },
  { href: '#gallery', label: 'Gallery' },
  { href: 'https://gurjarartandculturetrust.com/donateQR.html', label: 'Donate / Support' },
] as const;
