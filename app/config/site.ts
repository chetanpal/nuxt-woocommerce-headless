// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SITE CONFIGURATION
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// This is the SINGLE place to customize all brand content, navigation,
// footer links, hero copy, and value propositions.
//
// Site name & URL are set in .env (NUXT_PUBLIC_SITE_NAME, NUXT_PUBLIC_SITE_URL)
// and read via useRuntimeConfig().public.siteName / siteUrl.
//
// Everything else is configured below.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// ── Navigation ──────────────────────────────────────────────────────

export const headerNav = [
  { label: 'Shop', to: '/shop' },
  { label: 'New In', to: '/shop?new=true' },
  { label: 'Editorial', to: '/blog' },
]

export const footerColumns = [
  {
    title: 'Shop',
    links: [
      { label: 'New In', to: '/shop?new=true' },
      { label: 'Outerwear', to: '/shop/outerwear' },
      { label: 'Knitwear', to: '/shop/knitwear' },
      { label: 'Accessories', to: '/shop/accessories' },
    ],
  },
  {
    title: 'House',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Sustainability', to: '/sustainability' },
      { label: 'Stores', to: '/stores' },
      { label: 'Careers', to: '/careers' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Orders', to: '/account/orders' },
      { label: 'Shipping', to: '/shipping' },
      { label: 'Returns', to: '/returns' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    title: 'Social',
    links: [
      { label: 'Instagram', to: '#' },
      { label: 'Pinterest', to: '#' },
      { label: 'Newsletter', to: '#' },
    ],
  },
]

export const legalLinks = [
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
  { label: 'Cookie Settings', action: 'cookie-settings' as const },
]

// ── Home Page ───────────────────────────────────────────────────────

export const hero = {
  image: '/images/hero-banner.jpg',
  title: 'The Quiet Hours',
  subtitle: 'The Autumn / Winter 2026 Collection',
  description: 'Tailored softness for the long season — considered cuts, natural fibres, and a palette drawn from late winter light.',
  ctaLabel: 'Shop the collection',
  ctaLink: '/shop',
  metaLeft: 'Campaign No. 01',
  metaRight: 'Est. MMXXVI — Paris',
}

export const editorial = {
  image: '/images/editorial-feature.jpg',
  imageAlt: 'Wide-leg trousers in natural linen',
  label: 'Editorial — No. 03',
  heading: 'The Wide-Leg Edit',
  body: "Structured silhouettes meet effortless drape. Discover the season's most considered trouser shapes, cut from pure linen and deadstock wool.",
  ctaLabel: 'Shop the edit',
  ctaLink: '/shop',
  stats: [
    { value: '12', caption: 'Silhouettes' },
    { value: '5', caption: 'Natural fabrics' },
  ],
}

export const brandStatement = {
  heading: 'Quiet luxury,',
  headingEmphasis: 'made to last.',
  body: "Designed in Paris. Crafted from the world's finest natural fibres.\nPieces that earn their place in every wardrobe — for decades, not seasons.",
  ctaLabel: 'Our story',
  ctaLink: '/about',
}

export const valueProps = [
  {
    tag: '01 / Shipping',
    title: 'Carbon-neutral delivery',
    body: 'Complimentary over $250, with tracked dispatch in 1-2 business days.',
  },
  {
    tag: '02 / Returns',
    title: 'Thirty-day returns',
    body: 'Changed your mind? Return any unworn piece within thirty days, free.',
  },
  {
    tag: '03 / Craft',
    title: 'Responsibly made',
    body: 'Natural fibres and small-batch ateliers we visit and know by name.',
  },
]

// ── Fonts ────────────────────────────────────────────────────────────
// Change these to swap fonts across the entire site.
// Also update assets/scss/_tokens.scss ($font-display, $font-body).

export const fonts = {
  url: 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;0,6..96,600;0,6..96,700;1,6..96,500;1,6..96,600&family=Schibsted+Grotesk:wght@400;500;600;700&display=swap',
  // Preconnect domains — update if switching to a different font provider
  preconnect: [
    'https://fonts.googleapis.com',
    'https://fonts.gstatic.com',
  ],
}
