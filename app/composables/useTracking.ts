// GA4 Enhanced E-commerce tracking composable.
// Wraps dataLayer.push() calls and respects cookie consent.

interface TrackingProduct {
  item_id: string | number
  item_name: string
  price?: number
  quantity?: number
  item_category?: string
  item_variant?: string
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[]
  }
}

export function useTracking() {
  const consent = useCookieConsent()

  function push(event: string, data: Record<string, unknown> = {}) {
    if (!consent.canTrack.value) return
    if (import.meta.server) return
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({ event, ...data })
  }

  function trackViewItemList(items: TrackingProduct[], listName?: string) {
    push('view_item_list', {
      item_list_name: listName || 'Shop',
      items: items.map(mapItem),
    })
  }

  function trackSelectItem(item: TrackingProduct, listName?: string) {
    push('select_item', {
      item_list_name: listName,
      items: [mapItem(item)],
    })
  }

  function trackViewItem(item: TrackingProduct) {
    push('view_item', {
      currency: getStoreCurrency(),
      value: item.price || 0,
      items: [mapItem(item)],
    })
  }

  function trackAddToCart(item: TrackingProduct) {
    push('add_to_cart', {
      currency: getStoreCurrency(),
      value: (item.price || 0) * (item.quantity || 1),
      items: [mapItem(item)],
    })
  }

  function trackRemoveFromCart(item: TrackingProduct) {
    push('remove_from_cart', {
      currency: getStoreCurrency(),
      value: (item.price || 0) * (item.quantity || 1),
      items: [mapItem(item)],
    })
  }

  function trackViewCart(items: TrackingProduct[], value: number) {
    push('view_cart', {
      currency: getStoreCurrency(),
      value,
      items: items.map(mapItem),
    })
  }

  function trackBeginCheckout(items: TrackingProduct[], value: number) {
    push('begin_checkout', {
      currency: getStoreCurrency(),
      value,
      items: items.map(mapItem),
    })
  }

  function trackAddShippingInfo(shippingTier: string) {
    push('add_shipping_info', { shipping_tier: shippingTier })
  }

  function trackAddPaymentInfo(paymentType: string) {
    push('add_payment_info', { payment_type: paymentType })
  }

  function trackPurchase(transactionId: string, value: number, items: TrackingProduct[], shipping?: number, tax?: number) {
    push('purchase', {
      transaction_id: transactionId,
      currency: getStoreCurrency(),
      value,
      shipping: shipping || 0,
      tax: tax || 0,
      items: items.map(mapItem),
    })
  }

  function trackSearch(searchTerm: string) {
    push('search', { search_term: searchTerm })
  }

  function trackSignUp() {
    push('sign_up', { method: 'email' })
  }

  function trackLogin() {
    push('login', { method: 'email' })
  }

  return {
    push,
    trackViewItemList,
    trackSelectItem,
    trackViewItem,
    trackAddToCart,
    trackRemoveFromCart,
    trackViewCart,
    trackBeginCheckout,
    trackAddShippingInfo,
    trackAddPaymentInfo,
    trackPurchase,
    trackSearch,
    trackSignUp,
    trackLogin,
  }
}

function mapItem(item: TrackingProduct) {
  return {
    item_id: String(item.item_id),
    item_name: item.item_name,
    price: item.price || 0,
    quantity: item.quantity || 1,
    item_category: item.item_category || '',
    item_variant: item.item_variant || '',
  }
}
