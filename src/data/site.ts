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
  /* The fan of reels beside the name (design canvas: Hero C). The first stands in front, the other two lean
     behind it. 8 s cuts of the Trust's Mahotsav 2025 reels, muted and looped. */
  reels: [
    { src: '/video/mahotsav-2025-folk-dance.mp4', poster: '/video/mahotsav-2025-folk-dance.jpg', tag: 'Folk dance, main stage' },
    { src: '/video/reels/women-dance.mp4', poster: '/video/reels/women-dance.jpg', tag: 'Women’s folk dance' },
    { src: '/video/reels/turban-dance.mp4', poster: '/video/reels/turban-dance.jpg', tag: 'Pagdi dance' },
  ],
  reelsCaption: 'Reels from Mahotsav 2025', // UI
  pause: 'Pause the reels', // UI
  play: 'Play the reels', // UI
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
      { label: 'Event Enquiry', href: '/join' }, // the full form on its own page (it replaced the old pop-up)
      // Two buttons only, as in the hero: the Donate band further down the page asks for support.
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
  /* Words shared by the enquiry forms (/join and the Find Us card): kicker and title are the Join section's own words. */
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

/** The four QR pages: each has its own short URL so a QR code can be printed for it and put up at the venue.
    Words marked UI are ours; numbers and the bank QR still to come are marked TODO. */
export const QR_PAGES = {
  register: {
    path: '/register',
    kicker: 'Register', // UI
    kickerHi: 'पंजीकरण',
    title: 'Register for Gurjar Mahotsav 2026', // UI
    lead: 'Two quick steps. Leave your number first, then tell us a little more if you have a minute.', // UI
    step1: 'Your number', // UI
    step1Lead: 'We save your number as soon as you press Next.', // UI
    next: 'Next', // UI
    step2: 'A little more about you', // UI
    step2Lead: 'All optional. It helps the team plan the three days.', // UI
    roleTitle: 'I am coming as', // UI
    roles: ['Visitor', 'Volunteer', 'Artist', 'Exhibitor', 'Institution', 'Partner'] as const,
    send: 'Finish registration', // UI
    skip: 'Skip, I am done', // UI
    back: 'Edit my number', // UI
    saved: 'Your number is saved. Add a few more details, or skip.', // UI
    savedLater: 'We will save your number with the next step.', // UI
    doneTitle: 'You are registered', // UI
    doneLead: 'Thank you. The Mahotsav team will be in touch. See you at Surajkund on 25, 26 & 27 December.', // UI
    doneAgain: 'Register someone else', // UI
  },
  helpDesk: {
    path: '/help-desk',
    kicker: 'Help desk', // UI
    kickerHi: 'सहायता केंद्र',
    title: 'Need help at the Mahotsav?', // UI
    lead: 'Safety, medical, stalls, food, stay or getting around: call or WhatsApp the right desk. The team is on the ground all three days, 10 AM to 7 PM.', // UI
    call: 'Call', // UI
    whatsapp: 'WhatsApp', // UI
    soon: 'Number coming soon', // UI
    /* TODO: the desk numbers. Add { name, tel } for each person, tel in +91 form; an empty list shows "coming soon".
       Safety and medical come first, as the urgent ones, and also show India's national emergency number. */
    desks: [
      {
        key: 'safety',
        tone: 'maroon',
        title: 'Safety & security',
        titleHi: 'सुरक्षा',
        about: 'Any trouble, a lost child or person, theft, crowding',
        emergency: { label: 'Police & emergency', tel: '112' },
        people: [] as { name: string; tel: string }[],
      },
      {
        key: 'medical',
        tone: 'pink',
        title: 'Medical',
        titleHi: 'चिकित्सा',
        about: 'First aid on the ground, feeling unwell, an injury',
        emergency: { label: 'Ambulance', tel: '108' },
        people: [] as { name: string; tel: string }[],
      },
      {
        key: 'stalls',
        tone: 'gold',
        title: 'Stall booking',
        titleHi: 'स्टॉल बुकिंग',
        about: 'Book a stall, stall rates, setting up your stall',
        people: [] as { name: string; tel: string }[],
      },
      {
        key: 'food',
        tone: 'orange',
        title: 'Food',
        titleHi: 'भोजन',
        about: 'Food stalls, langar, drinking water',
        people: [] as { name: string; tel: string }[],
      },
      {
        key: 'stay',
        tone: 'plum',
        title: 'Stay',
        titleHi: 'ठहरना',
        about: 'Rooms, dharamshala and night stay nearby',
        people: [] as { name: string; tel: string }[],
      },
      {
        key: 'logistics',
        tone: 'sky',
        title: 'Logistics',
        titleHi: 'व्यवस्था',
        about: 'Parking, transport, lost and found',
        people: [] as { name: string; tel: string }[],
      },
    ],
    emergencyNote: 'In an emergency', // UI
    officeTitle: 'Anything else', // UI
    officeLead: 'The Mahotsav office answers every other question.', // UI
  },
  feedback: {
    path: '/feedback',
    kicker: 'Feedback', // UI
    kickerHi: 'सुझाव',
    title: 'How was your Mahotsav?', // UI
    lead: 'Tell us what you loved and what we can do better next year. It takes a minute.', // UI
    ratingTitle: 'Your rating', // UI
    ratings: ['Poor', 'Okay', 'Good', 'Very good', 'Loved it'] as const, // UI, 1 to 5
    messageTitle: 'Your suggestions', // UI
    messageHint: 'What did you enjoy? What should we change?', // UI
    aboutTitle: 'About you (optional)', // UI
    send: 'Send feedback', // UI
    sent: 'Thank you for your feedback. It helps us make the next Mahotsav better.', // UI
  },
  donate: {
    path: '/donate',
    kicker: 'Support the Trust', // UI
    kickerHi: 'दान',
    title: 'Support Gurjar Art & Culture Trust', // UI
    lead: 'Your gift keeps Gurjar art, music and heritage alive. Give online, scan the QR with any UPI app, or transfer to the Trust’s bank account.', // UI
    /* Online: the Trust's Razorpay payment page (the same link as on new.gurjarartandculturetrust.com/donate).
       The donor types any amount there; it takes cards, UPI and net banking. */
    onlineKicker: 'Card · UPI · Net banking', // UI
    onlineTitle: 'Donate online', // UI
    onlineLead: 'Pay securely through Razorpay with any card, UPI app or net banking. You choose the amount.', // UI
    onlineButton: 'Donate via Razorpay', // UI
    razorpay: 'https://pages.razorpay.com/pl_KehvO2I2Jtlizc/view',
    scanTitle: 'Scan & pay', // UI
    scanHint: 'Open any UPI app (GPay, PhonePe, Paytm, BHIM) and scan.', // UI
    /* The Trust's UPI QR, from new.gurjarartandculturetrust.com/donate (it reads upi://pay?pa=GACT2.05@CMSIDFC).
       TODO: swap for the bank QR Diwakar is sending, if it differs. An empty path shows a placeholder. */
    qr: '/images/donate/upi-qr.png' as string,
    download: 'Download QR', // UI
    /* From the Trust's donate pages (gurjarartandculturetrust.com/donateQR.html and new.gurjarartandculturetrust.com/donate), checked 2026-12-23. */
    upi: 'gact2.05@cmsidfc',
    bank: [
      ['Account name', 'Gurjar Art and Culture Trust'],
      ['Account number', '10147039561'],
      ['IFSC', 'IDFB0020102'],
      ['Bank', 'IDFC First Bank'],
      ['Branch', 'New Friends Colony, New Delhi'],
      ['Account type', 'Savings'],
    ] as const,
    copy: 'Copy', // UI
    copied: 'Copied', // UI
    bankTitle: 'Bank transfer', // UI
    thanks: 'Thank you for supporting the Mahotsav.', // UI
  },
} as const;

/** Festival stages (home, after the programme): the seven stages from the organisers' plan, set around a
    ring (design canvas: Stages H). Each stage takes one leaf colour of the logo. Timings come later. */
export const STAGES = {
  kicker: 'Festival stages', // UI
  kickerHi: 'मंच',
  title: 'Seven stages. Three days.', // UI
  lead: 'Every part of Gurjar life gets its own stage at Surajkund, 25–27 December.', // UI
  centre: { big: '७ मंच', small: '३ दिन', line: '25–27 Dec · Surajkund' },
  note: 'Stage-wise timings will be announced by the organisers.', // UI
  list: [
    { key: 'swagat', name: 'Swagat', hi: 'स्वागत मंच', tone: 'gold' },
    { key: 'sanskriti', name: 'Sanskriti', hi: 'संस्कृति मंच', tone: 'orange' },
    { key: 'mahila', name: 'Mahila', hi: 'महिला मंच', tone: 'pink' },
    { key: 'samvaad', name: 'Samvaad', hi: 'संवाद मंच', tone: 'green' },
    { key: 'ragni', name: 'Ragni', hi: 'रागनी मंच', tone: 'maroon' },
    { key: 'bhajan', name: 'Bhajan', hi: 'भजन मंच', tone: 'sky' },
    { key: 'sansad', name: 'Yuva Gurjar Sansad', hi: 'युवा गुर्जर संसद', tone: 'violet' },
  ],
} as const;

/** Sponsors & well-wishers (home, after the organisers; design canvas: Supporters A). From the organisers'
    list, 2026-12-23. TODO: the sponsors' logos (a name tile shows until one is set) and a photo of Shri Vijay
    Pratap (his initials show until then). Photos: Rajesh Nagar from the Haryana Vidhan Sabha site, Manmohan
    Bhadana from PRS India (low resolution: ask his office for a better one). */
export const SUPPORTERS = {
  kicker: 'With our thanks', // UI
  kickerHi: 'आभार',
  title: 'Sponsors &', // UI
  titleEm: 'Well-wishers', // UI
  lead: 'Gurjar Mahotsav 2026 is made possible by the people and partners who stand behind it.', // UI
  main: { name: 'ACE Charitable Foundation', tier: 'Main sponsor', line: 'Gurjar Mahotsav 2026', logo: '' },
  partners: [
    { name: 'Supreme Hospital', tier: 'Medical partner', line: 'Faridabad', tone: 'green', logo: 'sponsors/supreme-hospital.png' },
    {
      name: 'Blue Angels Global School',
      tier: 'Supporting partner',
      line: 'Faridabad',
      tone: 'sky',
      logo: 'sponsors/blue-angels-global-school.png',
    },
    { name: 'Drishti Creation', tier: 'Sponsor', line: 'With us again', tone: 'orange', logo: '' },
  ],
  leadersTitle: 'With the support of', // UI
  leadersTitleHi: 'शुभचिंतक',
  leaders: [
    { name: 'Shri Rajesh Nagar', role: 'Minister of State, Government of Haryana', image: 'people/rajesh-nagar.jpg', focus: '50% 22%' },
    { name: 'Shri Manmohan Bhadana', role: 'MLA, Samalkha', image: 'people/manmohan-bhadana.jpg', focus: '50% 40%' },
    { name: 'Shri Vijay Pratap Singh', role: 'Congress leader, Faridabad', image: 'people/vijay-pratap.jpg', focus: '50% 40%' },
  ],
} as const;

/* Home, just above the footer: a slim green band asking for a donation (design canvas: Donate E, "Slim band
   above the footer"). The QR, UPI ID, Razorpay link and bank account come from QR_PAGES.donate. */
export const DONATE_BAND = {
  kickerHi: 'दान पत्र',
  title: 'Keep our traditions alive', // UI
  payTo: 'Scan, or pay to', // UI
  bankButton: 'Bank details', // UI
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

/** The header's "Visitors" dropdown (a group of tiles in the phone menu): the forms and desks besides
    Register, which is the header's own button. Tones match each page's colour. */
export const NAV_VISITORS = {
  label: 'Visitors', // UI
  title: 'At the Mahotsav', // UI
  items: [
    { href: '/help-desk', label: 'Help Desk', note: 'Safety, medical, stalls', icon: 'help', tone: 'green' },
    { href: '/feedback', label: 'Feedback', note: 'Tell us how it went', icon: 'feedback', tone: 'gold' },
    { href: '/donate', label: 'Donate', note: 'Support the Trust', icon: 'donate', tone: 'sky' },
    { href: '/join', label: 'Event Enquiry', note: 'Stalls, volunteers, partners', icon: 'enquiry', tone: 'orange' },
  ],
} as const;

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
