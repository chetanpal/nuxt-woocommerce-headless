# Nuxt WooCommerce Headless

A production-ready headless WooCommerce storefront built with **Nuxt 3**, **Vue 3**, **TypeScript**, and **Pinia**. Features server-side rendering, full cart/checkout via WC Store API, Stripe payment integration, blog support, and a refined "quiet luxury" design system.

## Tech Stack

- **Framework:** Nuxt 3 (Vue 3, SSR, file-based routing)
- **Language:** TypeScript (strict mode)
- **State Management:** Pinia (cart, auth, wishlist, UI)
- **Styling:** SCSS + CSS custom properties (design tokens)
- **Data — Catalog/Blog:** WordPress REST API v2
- **Data — Cart/Checkout:** WooCommerce Store API
- **Payments:** Stripe Elements (via WC Stripe Gateway)
- **Image Optimization:** @nuxt/image (WebP, responsive srcsets)
- **SEO:** SSR, JSON-LD structured data, auto sitemap, `useSeoMeta()`
- **Analytics:** Google Tag Manager + GA4 (consent-gated, GDPR compliant)
- **Deployment:** Vercel (zero-config Nuxt 3 preset)

## Prerequisites

- **Node.js** 18+
- **WordPress** site with:
  - [WooCommerce](https://woocommerce.com/) installed and configured
  - [JWT Auth for WP REST API](https://wordpress.org/plugins/jwt-auth-for-wp-rest-api/) plugin
  - REST API enabled (not blocked by security plugins)
  - Permalinks set to "Post name"
  - WooCommerce REST API keys generated (Settings > Advanced > REST API)

## Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/chetanpal/nuxt-woocommerce-headless.git
cd nuxt-woocommerce-headless

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your WordPress URL and WooCommerce API keys

# 4. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the storefront.

## Configuration

### Environment Variables (.env)

Copy `.env.example` to `.env` and set your values:

| Variable | Required | Description |
|---|---|---|
| `NUXT_PUBLIC_SITE_NAME` | Yes | Your brand/store name |
| `NUXT_PUBLIC_SITE_URL` | Yes | Your production URL (for SEO, OG tags) |
| `NUXT_WP_URL` | Yes | WordPress site URL (server-only) |
| `NUXT_WC_CONSUMER_KEY` | Yes | WooCommerce REST API consumer key |
| `NUXT_WC_CONSUMER_SECRET` | Yes | WooCommerce REST API consumer secret |
| `NUXT_PUBLIC_GTM_ID` | No | Google Tag Manager container ID |
| `NUXT_PUBLIC_STRIPE_PUBLIC_KEY` | No | Stripe publishable key (for checkout) |
| `NUXT_PUBLIC_FREE_SHIPPING_THRESHOLD` | No | Free shipping threshold amount (0 = disabled) |
| `NUXT_REVALIDATION_SECRET` | No | Secret for ISR revalidation webhook |

### Brand Customization

To rebrand for your own store, edit two files:

1. **`.env`** — Change `NUXT_PUBLIC_SITE_NAME` and `NUXT_PUBLIC_SITE_URL`. All page titles, SEO meta, JSON-LD, and footer copyright update automatically.

2. **`app/config/site.ts`** — Change navigation links, footer columns, hero content, editorial copy, value propositions, and font URLs.

3. **`app/assets/scss/_tokens.scss`** — Change design tokens (colors, typography, spacing).

### WordPress Setup

JWT authentication requires adding this to your `wp-config.php`:

```php
define('JWT_AUTH_SECRET_KEY', 'your-long-random-secret-here');
define('JWT_AUTH_CORS_ENABLE', true);
```

Generate a secret key at: https://api.wordpress.org/secret-key/1.1/salt/

## Project Structure

```
app/
  config/site.ts          # Brand content, nav, hero, footer (single config file)
  assets/scss/            # Design tokens, typography, animations, base styles
  components/             # Vue components (layout, home, shop, product, cart, etc.)
  composables/            # Reusable logic (useProducts, useCart, useAuth, useSeo, etc.)
  pages/                  # File-based routing (shop, product, blog, account, etc.)
  stores/                 # Pinia stores (cart, auth, wishlist, ui)
  types/                  # TypeScript interfaces
  utils/                  # Utility functions (formatCurrency, sanitizeHtml, etc.)
server/
  api/                    # Nitro API routes (proxies WP/WC calls, hides API keys)
  utils/                  # Server utilities (wc-fetch with retry/backoff)
```

## Features

- **Server-Side Rendering (SSR)** — Full SEO support, fast initial load
- **ISR (Incremental Static Regeneration)** — Cached pages with on-demand revalidation
- **Product Catalog** — Listing, filtering by category, sorting, pagination
- **Product Detail Pages** — Image gallery, variant selection (color/size), reviews
- **Shopping Cart** — Synced with WC Store API, coupon codes, free shipping progress bar
- **Checkout** — Multi-step form with Stripe Elements integration
- **Customer Accounts** — Login, registration, order history, address management
- **Wishlist** — Persisted to localStorage, syncs with WP user meta when logged in
- **Blog** — WordPress posts with category filtering, pagination, social sharing
- **Custom Post Types** — Editorial, lookbook, campaign content from WordPress
- **Search** — Product + content search with race condition handling
- **GDPR Cookie Consent** — Granular consent banner, blocks analytics until approved
- **Responsive Design** — Mobile-first, 760px breakpoint, touch-friendly
- **Accessibility** — ARIA labels, focus trapping for modals/drawers, keyboard navigation

## Scripts

```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build (node-server preset)
npm run lint         # Run ESLint
npm run test:unit    # Run Vitest unit tests
npm run test:e2e     # Run Playwright e2e tests
```

## Deployment

### Vercel (Recommended)

1. Connect your GitHub repo to Vercel
2. Set environment variables in Vercel project settings
3. Deploy — Nuxt 3 is auto-detected with zero config

Use separate env values for Preview vs Production (e.g., Stripe test keys for preview).

### Other Platforms

Change the Nitro preset in `nuxt.config.ts`:

```ts
nitro: {
  preset: 'node-server', // or 'netlify', 'cloudflare', etc.
}
```

## License

This project is provided as-is for educational and commercial use.
