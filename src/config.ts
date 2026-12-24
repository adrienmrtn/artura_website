// One place for every fact the pages repeat. Update here, not in the pages.

export const SITE = {
  name: 'Artura',
  appName: 'Artura - Art Learning',
  tagline: 'Discover art differently',
  description:
    'Artura is an iPhone and Android app that teaches art history one masterpiece a day, with short guided lessons, zoomed details, quizzes, review cards and games.',
  locale: 'en_US',
  lang: 'en',
  publisher: 'Vik Studios',
  email: 'support@vikstudios.com',
  /** Date the facts on the site were last checked (ISO). */
  updated: '2026-12-11',
  /** Date the site was first published (ISO). */
  published: '2026-12-11',
};

export const APP = {
  bundleId: 'com.vikstudios.artura',
  /** App Store URL, without a country code so Apple opens the visitor's own store. Set to null to show "Coming soon". */
  appStore: 'https://apps.apple.com/app/artura-art-learning/id6767235995' as string | null,
  /** Opens Google Play on Android and the App Store elsewhere: redirects in vercel.json. public/img/qr-get-the-app.svg encodes it. */
  link: 'https://artura-app.com/get/',
  /** App Store id, for the Safari Smart App Banner. */
  appStoreId: '6767235995' as string | null,
  /** Google Play URL. Set to null if the listing is not public yet. */
  googlePlay: 'https://play.google.com/store/apps/details?id=com.vikstudios.artura' as string | null,
  ios: 'iOS 17 or later',
  android: 'Android 8 or later',
  uiLanguages: 30,
  translatedLessons: 100,
  dailyReviewCards: 10,
  games: [
    { name: 'Mystery Zoom', text: 'Guess the artwork from a tiny detail.', img: '/img/game-mystery-zoom.webp' },
    { name: 'Timeline', text: 'Put paintings in the right order.', img: '/img/game-timeline.webp' },
    { name: 'True or False', text: 'Test the stories you thought you knew.', img: '/img/game-true-or-false.webp' },
    { name: 'Palette', text: 'Spot the colors behind the masterpiece.', img: '/img/game-palette.webp' },
  ],
};

/**
 * The paid path at /start/, where ads land: a short quiz, then Artura Pro bought on the web (RevenueCat Web
 * Billing, paid through Stripe) and unlocked in the app by the link shown after the payment.
 */
export const FUNNEL = {
  /**
   * Public Web Billing key of the RevenueCat project "Artura" (starts with rcb_, safe to ship).
   * Empty: the page works as a preview, with the sample prices below and no payment.
   */
  rcKey: 'rcb_uEuGOuGhAfprsmAEiofTMeemZRdL',
  /** Sandbox key of the same app (test cards, nothing charged): used everywhere but on the production domain. */
  rcSandboxKey: 'rcb_sb_OMCxNKeBrLmlNUEvEioawAOoU',
  /** Where rcKey is used. Vercel previews and localhost get the sandbox key. */
  liveHosts: ['artura-app.com', 'www.artura-app.com'],
  /** RevenueCat offering holding the web plans (packages Annual and Monthly). */
  offering: 'web',
  /** Shown only while rcKey is empty. */
  sample: { yearly: 29.99, monthly: 6.99, currency: 'EUR', trialDays: 0 },
  /**
   * A year of Artura Pro to give (/gift/, /redeem/): RevenueCat offering holding one package with the one-time Web
   * Billing product "artura_gift_1y". Until it is there, /gift/ shows giftSample and no payment. giftApi: the function
   * that opens a gift (gift-api/gift-redeem, a Supabase Edge Function of the project qg-vik; see gift-api/README.md).
   */
  giftOffering: 'gift_card',
  giftApi: 'https://jvptwclrlxiyzahmqbbx.supabase.co/functions/v1/gift-redeem',
  giftSample: { price: 29.99, currency: 'EUR' },
  /** Meta pixel id (dataset "Artura", the one the app reports to). Empty: no pixel and no consent banner. */
  metaPixel: '1048866718250020',
  /**
   * Sign-in with the account used in the app: Artura Pro bought here then unlocks there on sign-in, with no link.
   * All public values. A button shows only when its id and supabaseKey are set; the e-mail field always stays.
   */
  supabaseUrl: 'https://dsbhaddvzpswkjzqskhv.supabase.co',
  /** Publishable (anon) key of the app's Supabase project: Supabase › Project Settings › API keys. */
  supabaseKey: 'sb_publishable_11sS24eqeei_oxKwtMOn9g_1ZljvIwT',
  /** Google OAuth web client, the one the Android app signs in with. Its "Authorized JavaScript origins" must list this site. */
  googleClientId: '518521814725-jvnj3vg5qrlnf0pihr65shud3bv903ps.apps.googleusercontent.com',
  /** Apple Services ID made for this site (not the app's bundle id); also listed in Supabase › Authentication › Apple. */
  appleServicesId: 'com.vikstudios.artura.web',
  /** Days during which a web purchase is refunded on request (section "Right of withdrawal" of the terms). */
  refundDays: 14,
  /** Page Apple sends the visitor back to after "Continue with Apple": must be a Return URL of the Services ID. */
  appleReturn: 'https://artura-app.com/start/',
  /** Paintings offered for the course preview of /start/ (lessons with a guided tour), as in the app's onboarding. */
  courses: ['gogh-the-starry-night', 'vermeer-girl-with-a-pearl-earring', 'hokusai-the-great-wave-off-kanagawa', 'vinci-mona-lisa'],
  /** Free and Pro, as the app limits them (LessonPaywall). Shown on the offer. */
  compare: [
    { label: 'One lesson a day', free: true },
    { label: 'Every lesson, as many as you like', free: false },
    { label: 'The quiz at the end of each lesson', free: false },
    { label: 'All games and training', free: false },
    { label: 'The artwork of the day widget', free: false },
    { label: 'The lessons on the web too', free: false },
  ],
  /** Questions under the offer. {refund} becomes refundDays. Keep the answers in line with the terms. */
  faq: [
    { q: 'How do I get Artura Pro in the app?', a: 'Download Artura on your iPhone or Android phone. If you signed in with Apple or Google here, sign in to the app with the same account: Artura Pro is already there. If you used your e-mail address, open the button in your receipt e-mail on your phone and the app opens with Artura Pro unlocked.' },
    { q: 'Can I cancel anytime?', a: 'Yes, in two clicks, with the "Manage subscription" link in your receipt e-mail or on artura-app.com/learn. You keep Artura Pro until the end of the period you paid for, and nothing more is charged.' },
    { q: 'What if Artura is not for me?', a: 'Write to us within {refund} days of your first payment and we refund you in full. No form, no questions.' },
    { q: 'Will I be charged automatically?', a: 'Yes. The subscription renews at the end of each period, monthly or yearly, until you cancel. You get a receipt by e-mail each time.' },
    { q: 'Does it work on iPhone and Android?', a: 'Yes, on both, and on the web. One subscription covers all of them when you use the same account.' },
    { q: 'I already pay for Artura Pro in the app.', a: 'Then you already have everything: no need to pay again. A subscription bought in the app is managed in the settings of the App Store or Google Play.' },
    { q: 'Is the payment secure?', a: 'Payments are handled by Stripe, used by millions of businesses. Your card number never reaches us. Prices include VAT.' },
  ],
  terms: 'https://vikstudios.com/artura/terms',
  privacy: 'https://vikstudios.com/artura',
};

/** Host of the artwork images (public storage of the app's catalog). */
export const IMAGE_HOST = 'https://dsbhaddvzpswkjzqskhv.supabase.co';

/** Main menu. The labels are in src/i18n/<language>/common.json, under "nav". */
export const NAV = [
  { href: '/#how-it-works', key: 'howItWorks' },
  { href: '/artworks/', key: 'artworks' },
  { href: '/movements/', key: 'movements' },
  { href: '/best-art-history-apps/', key: 'compare' },
  { href: '/about/', key: 'about' },
] as const;

export const FEATURED = [
  'gogh-the-starry-night',
  'vinci-mona-lisa',
  'vermeer-girl-with-a-pearl-earring',
  'klimt-the-kiss',
  'hokusai-the-great-wave-off-kanagawa',
  'velazquez-las-meninas',
  'monet-impression-sunrise',
  'millet-the-gleaners',
  'seurat-a-sunday-on-la-grande-jatte',
  'caillebotte-the-floor-scrapers',
  'gogh-sunflowers',
  'monet-water-lilies',
];

/** Local copies of the featured works (fast, no third-party request on the home page). */
export const LOCAL_IMG: Record<string, { src: string; w: number; h: number }> = {
  'gogh-the-starry-night': { src: '/img/starry-night-thumb.webp', w: 600, h: 475 },
  'vinci-mona-lisa': { src: '/img/mona-lisa.webp', w: 700, h: 1043 },
  'vermeer-girl-with-a-pearl-earring': { src: '/img/girl-with-a-pearl-earring.webp', w: 700, h: 829 },
  'klimt-the-kiss': { src: '/img/the-kiss-klimt.webp', w: 700, h: 701 },
  'hokusai-the-great-wave-off-kanagawa': { src: '/img/great-wave.webp', w: 900, h: 605 },
  'velazquez-las-meninas': { src: '/img/las-meninas.webp', w: 700, h: 805 },
  'monet-impression-sunrise': { src: '/img/impression-sunrise.webp', w: 900, h: 700 },
  'millet-the-gleaners': { src: '/img/the-gleaners.webp', w: 900, h: 673 },
  'seurat-a-sunday-on-la-grande-jatte': { src: '/img/grande-jatte.webp', w: 900, h: 599 },
  'caillebotte-the-floor-scrapers': { src: '/img/floor-scrapers.webp', w: 900, h: 632 },
  'gogh-sunflowers': { src: '/img/sunflowers.webp', w: 700, h: 883 },
  'monet-water-lilies': { src: '/img/water-lilies.webp', w: 900, h: 864 },
};
