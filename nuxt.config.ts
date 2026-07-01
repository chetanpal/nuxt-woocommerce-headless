// https://nuxt.com/docs/api/configuration/nuxt-config

// ── Defaults (overridden by .env) ──────────────────────────────────
// Change these OR set the matching env vars in .env — either works.
const SITE_NAME = process.env.NUXT_PUBLIC_SITE_NAME || 'My Store'
const SITE_URL = process.env.NUXT_PUBLIC_SITE_URL || 'https://example.com'
const WP_URL = process.env.NUXT_WP_URL || 'https://your-wordpress-site.com'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@pinia/nuxt',
    '@nuxt/image',
    '@vueuse/nuxt',
    '@nuxtjs/sitemap',
    'pinia-plugin-persistedstate/nuxt',
    'nuxt-schema-org',
  ],

  css: ['~/assets/scss/main.scss'],

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "~/assets/scss/_tokens" as *;',
        },
      },
    },
  },

  // ── Runtime Config ─────────────────────────────────────────────────
  // All values here are overridden by matching env vars in .env.
  // See .env.example for the full list.
  runtimeConfig: {
    // Server-only (never exposed to client)
    wpUrl: WP_URL,
    wcConsumerKey: '',
    wcConsumerSecret: '',
    revalidationSecret: '',

    // Public (exposed to client)
    public: {
      siteUrl: SITE_URL,
      siteName: SITE_NAME,
      gtmId: '',
      stripePublicKey: '',
      freeShippingThreshold: 0,
    },
  },

  site: {
    url: SITE_URL,
    name: SITE_NAME,
  },

  schemaOrg: {
    identity: {
      type: 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.svg`,
    },
  },

  sitemap: {
    sources: ['/api/__sitemap__/urls'],
  },

  image: {
    quality: 80,
    format: ['webp'],
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
    },
  },

  routeRules: {
    '/': { isr: 3600 },
    '/shop': { isr: 3600 },
    '/shop/**': { isr: 3600 },
    '/product/**': { isr: 3600 },
    '/blog/**': { isr: 3600 },
    '/account/**': { ssr: false },
  },

  nitro: {
    preset: 'vercel',
    compressPublicAssets: true,
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
    },
  },
})
