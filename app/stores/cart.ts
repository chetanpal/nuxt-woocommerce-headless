// Cart store — client-side cart state synced with WC Store API.
// This store is the source of truth for cart display.
// All mutations call the Store API, then update local state.

import { defineStore } from 'pinia'
import type { CartItem, CartTotals, CartCoupon, ShippingRate } from '~/types/cart'

export const useCartStore = defineStore('cart', () => {
  const config = useRuntimeConfig()
  const freeShippingThreshold = computed(() => Number(config.public.freeShippingThreshold) || 0)

  const items = ref<CartItem[]>([])
  const totals = ref<CartTotals>({
    subtotal: 0,
    shipping: 0,
    discount: 0,
    tax: 0,
    total: 0,
    currency: 'USD',
    currencySymbol: '$',
  })
  const coupons = ref<CartCoupon[]>([])
  const shippingRates = ref<ShippingRate[]>([])
  const shippingMethodName = ref('')
  const isLoading = ref(false)
  const hasFetched = ref(false)
  const error = ref<string | null>(null)
  let pendingOps = 0
  let fetchPromise: Promise<void> | null = null

  // Computed
  const itemCount = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0),
  )

  const isEmpty = computed(() => items.value.length === 0)

  const hasFreeShippingThreshold = computed(() => freeShippingThreshold.value > 0)

  const freeShippingRemaining = computed(() => {
    if (!hasFreeShippingThreshold.value) return null
    if (totals.value.subtotal >= freeShippingThreshold.value) return null
    if (totals.value.subtotal === 0) return null
    return freeShippingThreshold.value - totals.value.subtotal
  })

  const freeShippingProgress = computed(() => {
    if (!hasFreeShippingThreshold.value) return 0
    if (totals.value.subtotal >= freeShippingThreshold.value) return 100
    return (totals.value.subtotal / freeShippingThreshold.value) * 100
  })

  // Guard to prevent concurrent mutations from corrupting cart state
  function startOp() { pendingOps++; isLoading.value = true }
  function endOp() { pendingOps--; if (pendingOps <= 0) { pendingOps = 0; isLoading.value = false } }

  // Actions
  async function fetchCart(force = false) {
    // Skip if already fetched (prevents duplicate calls across plugins/components)
    if (hasFetched.value && !force) return
    // Deduplicate: if a fetch is already in flight, reuse it
    if (fetchPromise) return fetchPromise

    fetchPromise = _doFetchCart()
    try { await fetchPromise } finally { fetchPromise = null }
  }

  async function _doFetchCart() {
    startOp()
    error.value = null
    try {
      const data = await $fetch<{
        items: CartItem[]
        totals: CartTotals
        coupons: CartCoupon[]
        shippingRates: ShippingRate[]
        shippingMethodName: string
      }>('/api/cart')
      items.value = data.items
      totals.value = data.totals
      coupons.value = data.coupons
      shippingRates.value = data.shippingRates || []
      shippingMethodName.value = data.shippingMethodName || ''
    }
    catch (err) {
      error.value = 'Failed to load cart'
      console.error('[cart] fetchCart error:', err)
    }
    finally {
      endOp()
      hasFetched.value = true
    }
  }

  async function addItem(productId: number, quantity: number = 1, variation?: { attribute: string; value: string }[]) {
    startOp()
    error.value = null
    try {
      const data = await $fetch<{ items: CartItem[]; totals: CartTotals }>('/api/cart/add', {
        method: 'POST',
        body: { productId, quantity, variation },
      })
      items.value = data.items
      totals.value = data.totals
    }
    catch (err) {
      error.value = 'Failed to add item'
      console.error('[cart] addItem error:', err)
      throw err
    }
    finally {
      endOp()
    }
  }

  async function updateItemQuantity(key: string, quantity: number) {
    if (quantity < 1) return removeItem(key)

    startOp()
    error.value = null
    try {
      const data = await $fetch<{ items: CartItem[]; totals: CartTotals }>('/api/cart/update', {
        method: 'PUT',
        body: { key, quantity },
      })
      items.value = data.items
      totals.value = data.totals
    }
    catch (err) {
      error.value = 'Failed to update quantity'
      console.error('[cart] updateItemQuantity error:', err)
    }
    finally {
      endOp()
    }
  }

  async function removeItem(key: string) {
    startOp()
    error.value = null
    try {
      const data = await $fetch<{ items: CartItem[]; totals: CartTotals }>('/api/cart/remove', {
        method: 'DELETE',
        body: { key },
      })
      items.value = data.items
      totals.value = data.totals
    }
    catch (err) {
      error.value = 'Failed to remove item'
      console.error('[cart] removeItem error:', err)
    }
    finally {
      endOp()
    }
  }

  async function applyCoupon(code: string) {
    startOp()
    error.value = null
    try {
      const data = await $fetch<{ coupons: CartCoupon[]; totals: CartTotals }>('/api/cart/coupons', {
        method: 'POST',
        body: { code },
      })
      coupons.value = data.coupons
      totals.value = data.totals
    }
    catch (err) {
      error.value = 'Invalid coupon code'
      console.error('[cart] applyCoupon error:', err)
      throw err
    }
    finally {
      endOp()
    }
  }

  async function removeCoupon(code: string) {
    startOp()
    try {
      const data = await $fetch<{ coupons: CartCoupon[]; totals: CartTotals }>(`/api/cart/coupons/${code}`, {
        method: 'DELETE',
      })
      coupons.value = data.coupons
      totals.value = data.totals
    }
    catch (err) {
      console.error('[cart] removeCoupon error:', err)
    }
    finally {
      endOp()
    }
  }

  async function updateCustomerAddress(address: { country?: string; state?: string; postcode?: string; city?: string }) {
    try {
      const data = await $fetch<{
        items: CartItem[]
        totals: CartTotals
        shippingRates: ShippingRate[]
        shippingMethodName: string
      }>('/api/cart/update-customer', {
        method: 'POST',
        body: { shipping_address: address },
      })
      items.value = data.items
      totals.value = data.totals
      shippingRates.value = data.shippingRates || []
      shippingMethodName.value = data.shippingMethodName || ''
    }
    catch (err) {
      console.error('[cart] updateCustomerAddress error:', err)
    }
  }

  async function selectShippingRate(rateId: string) {
    try {
      const data = await $fetch<{
        items: CartItem[]
        totals: CartTotals
        shippingRates: ShippingRate[]
        shippingMethodName: string
      }>('/api/cart/select-shipping-rate', {
        method: 'POST',
        body: { rate_id: rateId },
      })
      items.value = data.items
      totals.value = data.totals
      shippingRates.value = data.shippingRates || []
      shippingMethodName.value = data.shippingMethodName || ''
    }
    catch (err) {
      console.error('[cart] selectShippingRate error:', err)
    }
  }

  function clearError() {
    error.value = null
  }

  return {
    items,
    totals,
    coupons,
    shippingRates,
    shippingMethodName,
    isLoading,
    hasFetched,
    error,
    itemCount,
    isEmpty,
    hasFreeShippingThreshold,
    freeShippingRemaining,
    freeShippingProgress,
    fetchCart,
    addItem,
    updateItemQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
    updateCustomerAddress,
    selectShippingRate,
    clearError,
  }
})
