// Store currency composable — fetches WooCommerce currency setting once,
// caches it app-wide, and provides it to formatCurrency.
// Uses useState for SSR-safe shared state (no cross-request contamination).

interface StoreSettings {
  currency: string
  currencyPos: string
  thousandSep: string
  decimalSep: string
  decimals: number
}

const DEFAULT_SETTINGS: StoreSettings = {
  currency: 'USD',
  currencyPos: 'left',
  thousandSep: ',',
  decimalSep: '.',
  decimals: 2,
}

export function useCurrency() {
  const settings = useState<StoreSettings>('currency-settings', () => ({ ...DEFAULT_SETTINGS }))
  const fetched = useState<boolean>('currency-fetched', () => false)

  const currency = computed(() => settings.value.currency)

  /** Fetch currency settings. In SSR this bakes the result into the payload
   *  so the client hydrates instantly without a separate network call. */
  async function fetchSettings() {
    if (fetched.value) return
    try {
      const data = await $fetch<StoreSettings>('/api/wc/settings')
      settings.value = data
    }
    catch {
      // Keep defaults
    }
    finally {
      fetched.value = true
    }
  }

  return {
    currency,
    settings,
    fetchSettings,
  }
}

/** Get the current store currency code (non-reactive, for use in utils) */
export function getStoreCurrency(): string {
  try {
    const settings = useState<StoreSettings>('currency-settings')
    return settings.value?.currency || 'USD'
  }
  catch {
    // Outside Nuxt context (e.g., during build), fall back
    return 'USD'
  }
}
