// WooCommerce Store API helper — proxies cart/checkout requests.
// The Store API uses a Cart-Token for session tracking and a Nonce for write auth.

import type { H3Event } from 'h3'

const STORE_API_BASE = '/wp-json/wc/store/v1'

/**
 * Forward a request to the WC Store API, preserving the cart session.
 * - Cart-Token: JWT that identifies the cart session (stored in httpOnly cookie)
 * - Nonce: Required for write operations (POST/PUT/DELETE), also stored in cookie
 */
export async function storeApiFetch<T>(
  event: H3Event,
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const config = useRuntimeConfig()
  const url = `${config.wpUrl}${STORE_API_BASE}/${path}`
  const method = options.method || 'GET'

  // Read session tokens from cookies
  let cartToken = getCookie(event, 'mr_cart_token') || ''
  let nonce = getCookie(event, 'mr_cart_nonce') || ''

  // For write operations, ensure we have both a cart token and nonce
  // Always initialize if nonce is missing (nonces expire faster than cart tokens)
  if (method !== 'GET' && !nonce) {
    const initHeaders: Record<string, string> = { 'Content-Type': 'application/json' }
    if (cartToken) initHeaders['Cart-Token'] = cartToken

    const initUrl = `${config.wpUrl}${STORE_API_BASE}/cart`
    const initResponse = await $fetch.raw(initUrl, {
      timeout: 15000,
      headers: initHeaders,
    })
    const initCartToken = initResponse.headers.get('cart-token') || initResponse.headers.get('Cart-Token') || ''
    nonce = initResponse.headers.get('nonce') || initResponse.headers.get('Nonce') || ''

    // Use the cart token from the init response (more reliable than a stale cookie)
    if (initCartToken) cartToken = initCartToken

    // Store them for subsequent requests
    if (cartToken) {
      setCookie(event, 'mr_cart_token', cartToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      })
    }
    if (nonce) {
      setCookie(event, 'mr_cart_nonce', nonce, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60, // 1 hour — nonces expire faster than cart tokens
        path: '/',
      })
    }
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (cartToken) {
    headers['Cart-Token'] = cartToken
  }
  if (nonce) {
    headers['Nonce'] = nonce
  }

  const response = await $fetch.raw<T>(url, {
    method: method as 'GET' | 'POST' | 'PUT' | 'DELETE',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    timeout: 15000,
  })

  // Update tokens from response
  const newToken = response.headers.get('cart-token') || response.headers.get('Cart-Token')
  if (newToken) {
    setCookie(event, 'mr_cart_token', newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })
  }

  const newNonce = response.headers.get('nonce') || response.headers.get('Nonce')
  if (newNonce) {
    setCookie(event, 'mr_cart_nonce', newNonce, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60, // 1 hour
      path: '/',
    })
  }

  return response._data as T
}

// --- Response normalizers ---

interface WcStoreCartItem {
  key: string
  id: number
  name: string
  slug: string
  quantity: number
  prices: {
    price: string
    regular_price: string
    sale_price: string
    currency_code: string
    currency_symbol: string
    currency_minor_unit: number
  }
  totals: {
    line_subtotal: string
    line_total: string
    currency_code: string
    currency_minor_unit: number
  }
  images: { id: number; src: string; thumbnail: string; alt: string }[]
  variation: { attribute: string; value: string }[]
}

interface WcStoreCartTotals {
  total_items: string
  total_shipping: string
  total_discount: string
  total_tax: string
  total_price: string
  currency_code: string
  currency_symbol: string
  currency_minor_unit: number
}

interface WcStoreCoupon {
  code: string
  totals: {
    total_discount: string
    currency_code: string
    currency_minor_unit: number
  }
}

interface WcStoreShippingRate {
  rate_id: string
  name: string
  method_id: string
  price: string
  currency_code: string
  currency_minor_unit: number
  selected: boolean
}

interface WcStoreShippingPackage {
  package_id: number
  name: string
  shipping_rates: WcStoreShippingRate[]
}

interface WcStoreCartResponse {
  items: WcStoreCartItem[]
  totals: WcStoreCartTotals
  coupons: WcStoreCoupon[]
  shipping_rates: WcStoreShippingPackage[]
  needs_shipping: boolean
  items_count: number
}

function minorToMajor(value: string, minorUnit: number): number {
  return parseInt(value, 10) / Math.pow(10, minorUnit)
}

export function normalizeCartResponse(raw: WcStoreCartResponse) {
  const items = raw.items.map((item) => {
    const unit = item.prices.currency_minor_unit
    const color = item.variation.find(v =>
      ['color', 'colour', 'pa_color', 'pa_colour'].includes(v.attribute.toLowerCase()),
    )?.value || ''
    const size = item.variation.find(v =>
      ['size', 'pa_size'].includes(v.attribute.toLowerCase()),
    )?.value || ''

    return {
      key: item.key,
      id: item.id,
      name: item.name,
      slug: item.slug,
      quantity: item.quantity,
      price: minorToMajor(item.prices.price, unit),
      line_total: minorToMajor(item.totals.line_total, item.totals.currency_minor_unit),
      image: item.images[0] ? {
        id: item.images[0].id,
        src: item.images[0].src,
        thumbnail: item.images[0].thumbnail,
        alt: item.images[0].alt,
      } : { id: 0, src: '', thumbnail: '', alt: item.name },
      variation: item.variation,
      color,
      size,
    }
  })

  const unit = raw.totals.currency_minor_unit
  const totals = {
    subtotal: minorToMajor(raw.totals.total_items, unit),
    shipping: minorToMajor(raw.totals.total_shipping, unit),
    discount: minorToMajor(raw.totals.total_discount, unit),
    tax: minorToMajor(raw.totals.total_tax || '0', unit),
    total: minorToMajor(raw.totals.total_price, unit),
    currency: raw.totals.currency_code,
    currencySymbol: raw.totals.currency_symbol,
  }

  const coupons = raw.coupons.map(c => ({
    code: c.code,
    discount: minorToMajor(c.totals.total_discount, c.totals.currency_minor_unit),
    discountFormatted: `${raw.totals.currency_symbol}${minorToMajor(c.totals.total_discount, c.totals.currency_minor_unit).toFixed(2)}`,
  }))

  // Extract shipping rates from the first package (most stores have one package)
  const shippingRates = (raw.shipping_rates?.[0]?.shipping_rates || []).map(rate => ({
    rateId: rate.rate_id,
    name: rate.name,
    methodId: rate.method_id,
    price: minorToMajor(rate.price, rate.currency_minor_unit),
    selected: rate.selected,
  }))

  const selectedShipping = shippingRates.find(r => r.selected)

  return {
    items,
    totals,
    coupons,
    shippingRates,
    shippingMethodName: selectedShipping?.name || '',
    needsShipping: raw.needs_shipping ?? true,
  }
}
