// Base WordPress REST API fetch wrapper.
// All WP/WC API calls go through this composable.
// Server-side calls use the private WP URL; client-side uses the public URL.

interface WpApiOptions {
  // Use 'wc' for WooCommerce endpoints, 'wp' for WordPress core
  api?: 'wp' | 'wc'
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: Record<string, unknown>
  params?: Record<string, string | number | boolean | undefined>
  // Cache key for SSR caching (Nuxt useAsyncData)
  key?: string
}

export function useWpApi<T>(endpoint: string, options: WpApiOptions = {}) {
  const { api = 'wp', method = 'GET', body, params, key } = options

  const basePath = api === 'wc' ? '/api/wc' : '/api/wp'
  const url = `${basePath}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`

  // Filter out undefined params
  const cleanParams: Record<string, string> = {}
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null) {
        cleanParams[k] = String(v)
      }
    }
  }

  const cacheKey = key || `${api}-${endpoint}-${JSON.stringify(cleanParams)}`

  return useAsyncData<T>(cacheKey, () =>
    $fetch<T>(url, {
      method,
      body,
      params: cleanParams,
    }),
  )
}

// Simple non-cached fetch for mutations
export function wpApiFetch<T>(endpoint: string, options: Omit<WpApiOptions, 'key'> = {}) {
  const { api = 'wp', method = 'GET', body, params } = options

  const basePath = api === 'wc' ? '/api/wc' : '/api/wp'
  const url = `${basePath}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`

  const cleanParams: Record<string, string> = {}
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null) {
        cleanParams[k] = String(v)
      }
    }
  }

  return $fetch<T>(url, {
    method,
    body,
    params: cleanParams,
  })
}
