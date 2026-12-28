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
  ogImage: { src: '/og/home.jpg', alt: 'Gurjar Mahotsav, 25, 26 & 27 December 2026, Surajkund Mela Ground, Faridabad' },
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
  /* The deck beside the name (design canvas: Hero C, grown on 2026-12-25 from three reels to one card for each
     of the eight stages, in STAGES order, each named on the card in its stage's colour). A card plays its clips
     (8 s cuts from the Mahotsav 2025 reels) or shows a festival photo; a card with more than one clip plays
     the next one each time it comes round. Five show at once, the front one upright and two leaning out on
     each side; the deck moves on when the front clip ends, and visitors can swipe it, tap a side card to bring
     it forward, or tap the front one to go to its stage. `start` is the card in front on load.
     TODO: real clips for Kavi Manch, Ragni, Bhajan and Paryavaran Prahari. Ragni has the men's folk dance and
     the other three a photo until then (Drive was throttling the Kavi Manch and Ragni originals on 2026-12-25). */
  start: 1,
  reels: [
    { stage: 'kavi', photo: 'photos/gm25-stage-night.jpg', focus: '50% 45%' },
    {
      stage: 'sanskriti',
      clips: [
        { src: '/video/mahotsav-2025-folk-dance.mp4', poster: '/video/mahotsav-2025-folk-dance.jpg' },
        { src: '/video/reels/turban-dance.mp4', poster: '/video/reels/turban-dance.jpg' },
      ],
    },
    { stage: 'mahila', clips: [{ src: '/video/reels/women-dance.mp4', poster: '/video/reels/women-dance.jpg' }] },
    { stage: 'samvaad', clips: [{ src: '/video/reels/samvaad.mp4', poster: '/video/reels/samvaad.jpg' }] },
    { stage: 'ragni', clips: [{ src: '/video/reels/men-dance.mp4', poster: '/video/reels/men-dance.jpg' }] },
    { stage: 'bhajan', photo: 'photos/mahotsav7.jpg', focus: '50% 50%' },
    {
      stage: 'sansad',
      clips: [
        { src: '/video/reels/sherry-singh-bhati.mp4', poster: '/video/reels/sherry-singh-bhati.jpg' },
        { src: '/video/reels/samman.mp4', poster: '/video/reels/samman.jpg' },
        { src: '/video/reels/bindu-dara-singh.mp4', poster: '/video/reels/bindu-dara-singh.jpg' },
      ],
    },
    { stage: 'paryavaran', photo: 'photos/gm24-save-birds.jpg', focus: '50% 40%' },
  ],
  /** The link on the front card, read after the stage's name. */
  toStage: 'See this stage', // UI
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
  organiser: { label: 'Organised by', name: 'Gurjar Art & Culture Trust' }, // GM
  /* "The mela grows each year" (design canvas: About N and About · Hara): the editions are the ground the
     mela stands on, and each year adds to it. The years play by themselves; a tap picks one. Only what is
     certain is shown: which edition each year was, and its dates (2022 and 2023 from the Trust's events page,
     timeline.json; 2024 from NBT, Dec 2024, news.json › nbt-2024-20-lakh; 2025 from timeline.json). Visitor
     numbers, states and places for past years were taken out on 2026-12-23: the organisers are not sure of
     them. 2026 from SITE. `short` is the line under a year on wide screens, left empty where there is none. */
  since: { label: 'Celebrating since', tagHi: 'हर साल बड़ा मेला', years: ['2022', '2023', '2024', '2025', '2026'] }, // UI
  mela: {
    label: 'Pick a year', // UI
    hint: 'Tap a year', // UI
    pause: 'Pause the animation', // UI
    play: 'Play the animation', // UI
    gate: { big: '25–27', small: 'Dec' }, // GM
    editions: [
      { year: '2022', short: '', title: 'The first Mahotsav', text: '23–24 December' }, // TRUST
      { year: '2023', short: '', title: 'The second Mahotsav', text: '23–24 December' }, // TRUST
      { year: '2024', short: '', title: 'The third Mahotsav', text: '23–25 December' }, // TRUST
      { year: '2025', short: '', title: 'The fourth Mahotsav', text: '23–25 December' }, // TRUST
      { year: '2026', short: '25–27 Dec', title: 'This year · 25–27 December', text: 'Surajkund Mela Ground, Faridabad' }, // GM
    ],
  },
  stats: [
    { value: 15, prefix: '', suffix: ' Lakh+', label: 'Visitors & community reach', big: true },
    { value: 13, prefix: '', suffix: '+', label: 'Regional cultures showcased' },
    { value: 3, prefix: '', suffix: ' Days', label: 'Of culture & celebration' },
  ],
} as const;

/** Speakers, artists and the team of 2026, from speakers-2026 (the Mahotsav's Instagram announcements) and
   the event's own reels. The home page has three of these sections; the order inside each is the client's
   (people.json: `featured`, `artist`, `lead`). */
export const PEOPLE = {
  speakers: {
    kicker: 'Voices of 2026',
    kickerHi: 'वक्ता',
    title: 'Key Speakers',
    titleStart: 'Key',
    titleEnd: 'Speakers',
    lead: 'Ministers, leaders and known faces from across the Gurjar community on the Mahotsav stage.',
    all: 'View all',
    allLabel: 'View all speakers',
    prevLabel: 'Earlier speakers',
    nextLabel: 'More speakers',
    facesLabel: 'More speakers',
    railsLabel: 'Key speakers of 2026',
    pageTitle: 'Speakers & Artists',
    pageLead: 'Everyone announced for Gurjar Mahotsav 2026, grouped by what they do. Tap a category to jump to it.',
  },
  artists: {
    kicker: 'On the stages',
    kickerHi: 'कलाकार',
    title: 'Artists & Performance',
    titleStart: 'Artists &',
    titleEnd: 'Performance',
    lead: 'Singers, actors, comedians and performers who brought the three days alive.',
    all: 'View all',
    allLabel: 'View all artists and performers',
    prevLabel: 'Earlier artists',
    nextLabel: 'More artists',
    facesLabel: 'More artists and performers, from each category',
    railsLabel: 'Artists and performers of 2026',
  },
  organisers: {
    kicker: 'The people behind it',
    kickerHi: 'आयोजक',
    title: 'Mahotsav Team',
    lead: 'Gurjar Art & Culture Trust and Team Gurjar Mahotsav, who plan, build and run the three days.',
    all: 'Meet the team',
    allLabel: 'Meet the Mahotsav team',
    railLabel: 'The Mahotsav team, as festival passes',
    pass: 'Team pass · 2026',
    passWhen: '25–27 Dec · Surajkund',
    pageTitle: 'Mahotsav Team',
    pageLead: 'The Trust and the team that put Gurjar Mahotsav 2026 together.',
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
    ogImage: { src: '/og/register.jpg', alt: 'Register for Gurjar Mahotsav 2026, 25, 26 & 27 December, Surajkund Mela Ground, Faridabad' },
    kicker: 'Register', // UI
    kickerHi: 'पंजीकरण',
    title: 'Register for Gurjar Mahotsav 2026', // UI
    lead: 'Entry is free. Leave your number and you are registered: it takes ten seconds.', // UI
    step1: 'Register free', // UI
    step1Lead: 'Only your phone number is needed. The rest goes on your Mahotsav ID card.', // UI
    gotra: 'Gotra', // UI
    next: 'Register', // UI
    /* After the number is saved, the rest of the form opens in place, for the ID card: it never says "step 2". */
    registered: 'You are registered!', // UI
    refLabel: 'Reg no', // UI
    step2: 'Now make your Mahotsav ID card', // UI
    step2Lead: 'Add your photo and a few details for your card, to share on WhatsApp. All optional.', // UI
    photo: 'Add your photo', // UI
    photoChange: 'Change photo', // UI
    photoNote: 'Your photo stays on your phone. It is only drawn on your card.', // UI
    roleTitle: 'I am coming as (tick all that apply)', // UI
    roles: ['Visitor', 'Volunteer', 'Artist', 'Exhibitor', 'Institution', 'Partner'] as const,
    send: 'Make my ID card', // UI
    skip: 'Skip, show my card', // UI
    savedLater: 'We could not save your number yet. It is sent again with your card.', // UI
    doneTitle: 'You are registered', // UI
    doneHi: 'हम हैं गुर्जर महोत्सव में!',
    doneLead: 'See you at Surajkund on 25, 26 & 27 December. Share your card and bring your family and friends: entry is free.', // UI
    share: 'Share on WhatsApp', // UI
    download: 'Download card', // UI
    /* {ref} is the registration number, {url} the /register page. */
    shareText:
      'हम हैं गुर्जर महोत्सव में! I am registered for Gurjar Mahotsav 2026 ({ref}), 25, 26 & 27 December at Surajkund Mela Ground, Faridabad. Entry is free, register here: {url}', // UI
    /* The ID card. */
    card: {
      hi: 'हम हैं गुर्जर महोत्सव में!',
      en: 'I am at Gurjar Mahotsav 2026',
      when: '25 · 26 · 27 December 2026',
      where: 'Surajkund Mela Ground, Faridabad',
      site: 'gurjarmahotsav.com',
    },
    /* The live counter (home page hero and this form). Hidden until the spreadsheet answers with a number. */
    count: { live: 'Live', label: 'people registered', cta: 'Register free', bar: 'Entry is free. It takes ten seconds.' }, // UI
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

/** Festival stages (home, after the programme): the eight stages from the organisers' plan, set around a
    ring (design canvas: Stages H). Each stage takes one leaf colour of the logo. Timings come later. */
export const STAGES = {
  kicker: 'Festival stages', // UI
  kickerHi: 'मंच',
  title: 'Eight stages. Three days.', // UI
  lead: 'Every part of Gurjar life gets its own stage at Surajkund, 25–27 December.', // UI
  centre: { big: '८ मंच', small: '३ दिन', line: '25–27 Dec · Surajkund' },
  note: 'Stage-wise timings will be announced by the organisers.', // UI
  list: [
    { key: 'kavi', name: 'Kavi Manch', hi: 'कवि मंच', tone: 'gold' },
    { key: 'sanskriti', name: 'Sanskriti', hi: 'संस्कृति मंच', tone: 'orange' },
    { key: 'mahila', name: 'Mahila', hi: 'महिला मंच', tone: 'pink' },
    { key: 'samvaad', name: 'Samvaad', hi: 'संवाद मंच', tone: 'green' },
    { key: 'ragni', name: 'Ragni', hi: 'रागनी मंच', tone: 'maroon' },
    { key: 'bhajan', name: 'Bhajan', hi: 'भजन मंच', tone: 'sky' },
    { key: 'sansad', name: 'Yuva Gurjar Sansad', hi: 'युवा गुर्जर संसद', tone: 'violet' },
    { key: 'paryavaran', name: 'Paryavaran Prahari', hi: 'पर्यावरण प्रहरी मंच', tone: 'leaf' },
  ],
} as const;

/** Sponsors & well-wishers (home, after the organisers; design canvas: Supporters A). From the organisers'
    list, 2026-12-23. TODO: the sponsors' logos (a name tile shows until one is set). Photos (shown large
    from 901px, so 600px square or more): Rajesh Nagar from the Haryana Vidhan Sabha site, Manmohan Bhadana
    from PRS India (low resolution: ask his office for a better one), Vijay Pratap Singh added later, Krishan Pal
    Gurjar added on 2026-12-25 (photo from the client, 462 x 540). */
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
  ],
  /* The sponsors' logo grid, under the cards, A to Z. A line is only what the sponsor's own logo or card says
     (place or trade); leave it '' when there is none. A sponsor without a logo yet shows its initials. */
  sponsorsTitle: 'Sponsors', // UI
  sponsorsTitleHi: 'प्रायोजक',
  sponsors: [
    { name: 'AKS Marketing Co.', line: 'Chandni Chowk · Gandhi Nagar', logo: 'sponsors/aks-marketing-co.png' },
    { name: 'Bhoomi Trading Co.', line: 'Gandhi Nagar, Delhi', logo: 'sponsors/bhoomi-trading-co.png' },
    { name: 'Drishti Creations', line: 'With us again', logo: 'sponsors/drishti-creations.png' },
    { name: 'J&R Fashion', line: '', logo: 'sponsors/jr-fashion.png' },
    { name: 'MJ Traders', line: 'Gandhi Nagar', logo: 'sponsors/mj-traders.png' },
    { name: 'Nandika Creations', line: 'Suits · Sarees · Lehengas', logo: 'sponsors/nandika-creations.png' },
    { name: 'Pratihar Fashion', line: 'A unit of Pratihar Enterprises', logo: 'sponsors/pratihar-fashion.png' },
    { name: 'S.S. Traders', line: '', logo: 'sponsors/ss-traders.png' },
  ],
  leadersTitle: 'With the support of', // UI
  leadersTitleHi: 'शुभचिंतक',
  leaders: [
    {
      name: 'Shri Krishan Pal Gurjar',
      role: 'Union Minister of State for Cooperation · MP, Faridabad',
      image: 'people/krishan-pal-gurjar.jpg',
      focus: '50% 30%',
    },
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

/** Technology partner: credited in the home thanks section (Supporters) and in the footer, as the user asked. */
export const TECH_PARTNER = {
  label: 'Technology partner',
  name: 'Softles Labs',
  href: 'https://www.softles.in/',
  /* For the card in the thanks section, from softles.in ("Web Design, Development & Automation Agency"). */
  line: 'Websites, web apps & AI automation', // UI
  logo: 'sponsors/softles.png',
} as const;

export const NAV = [
  { href: '#schedule', label: 'Highlights' },
  { href: '#speakers', label: 'Speakers' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#location', label: 'Location' },
] as const;

/** The header's "Visitors" dropdown (a group of tiles in the phone menu): the forms and desks besides
    Register, which is the header's own button. Tones match each page's colour. `hi`: its plain Hindi name,
    shown over the English on the footer's signposts. */
export const NAV_VISITORS = {
  label: 'Visitors', // UI
  title: 'At the Mahotsav', // UI
  items: [
    { href: '/help-desk', label: 'Help Desk', hi: 'सहायता चौकी', note: 'Safety, medical, stalls', icon: 'help', tone: 'green' },
    { href: '/feedback', label: 'Feedback', hi: 'सुझाव', note: 'Tell us how it went', icon: 'feedback', tone: 'gold' },
    { href: '/donate', label: 'Donate', hi: 'दान', note: 'Support the Trust', icon: 'donate', tone: 'sky' },
    { href: '/join', label: 'Event Enquiry', hi: 'पूछताछ', note: 'Stalls, volunteers, partners', icon: 'enquiry', tone: 'orange' },
  ],
} as const;

export const FOOTER_NAV = [
  { href: '#schedule', label: 'Festival Highlights' },
  { href: '/speakers', label: 'Speakers & Artists' },
  { href: '/organisers', label: 'Mahotsav Team' },
  { href: '/news', label: 'News & Clippings' },
  { href: '#gallery', label: 'Gallery' },
  { href: '/register', label: 'Register' },
  // Help Desk, Feedback and Donate are on the signposts beside the footer logo.
] as const;

/** The site's main call to action: the header button and the 2026 step of the Legacy timeline. */
export const MAIN_CTA = { label: 'Register Now', href: '/register' } as const;
