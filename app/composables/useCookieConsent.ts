// Cookie consent composable — GDPR-compliant consent management.
// Reads/writes consent state from a first-party cookie.

interface ConsentState {
  necessary: true // Always on
  analytics: boolean
  marketing: boolean
  functional: boolean
  timestamp: string
}

const DEFAULT_CONSENT: ConsentState = {
  necessary: true,
  analytics: false,
  marketing: false,
  functional: false,
  timestamp: '',
}

export function useCookieConsent() {
  const consent = useCookie<ConsentState | null>('mr_consent', {
    maxAge: 365 * 24 * 60 * 60, // 1 year
    sameSite: 'lax',
  })

  const hasConsented = computed(() => consent.value !== null)

  const canTrack = computed(() => consent.value?.analytics ?? false)
  const canMarket = computed(() => consent.value?.marketing ?? false)

  function acceptAll() {
    consent.value = {
      necessary: true,
      analytics: true,
      marketing: true,
      functional: true,
      timestamp: new Date().toISOString(),
    }
  }

  function acceptNecessaryOnly() {
    consent.value = {
      ...DEFAULT_CONSENT,
      timestamp: new Date().toISOString(),
    }
  }

  function updateConsent(preferences: Partial<Omit<ConsentState, 'necessary' | 'timestamp'>>) {
    consent.value = {
      necessary: true,
      analytics: preferences.analytics ?? false,
      marketing: preferences.marketing ?? false,
      functional: preferences.functional ?? false,
      timestamp: new Date().toISOString(),
    }
  }

  function revokeConsent() {
    consent.value = null
  }

  return {
    consent: computed(() => consent.value || DEFAULT_CONSENT),
    hasConsented,
    canTrack,
    canMarket,
    acceptAll,
    acceptNecessaryOnly,
    updateConsent,
    revokeConsent,
  }
}
