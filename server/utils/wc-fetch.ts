// Shared WooCommerce/WordPress fetch utility with retry logic.
// Retries once on network errors (not on 4xx client errors).

async function fetchWithRetry<T>(url: string, options: Record<string, unknown>, retries = 1, attempt = 0): Promise<T> {
  try {
    return await $fetch<T>(url, options)
  }
  catch (err: unknown) {
    const statusCode = (err as { statusCode?: number }).statusCode
    // Don't retry on client errors (4xx) — only retry on network/server errors
    if (retries > 0 && (!statusCode || statusCode >= 500)) {
      // Exponential backoff: 500ms, 1000ms, 2000ms...
      await new Promise(resolve => setTimeout(resolve, 500 * Math.pow(2, attempt)))
      return fetchWithRetry<T>(url, options, retries - 1, attempt + 1)
    }
    throw err
  }
}

async function fetchRawWithRetry<T>(url: string, options: Record<string, unknown>, retries = 1, attempt = 0) {
  try {
    return await $fetch.raw<T>(url, options)
  }
  catch (err: unknown) {
    const statusCode = (err as { statusCode?: number }).statusCode
    if (retries > 0 && (!statusCode || statusCode >= 500)) {
      await new Promise(resolve => setTimeout(resolve, 500 * Math.pow(2, attempt)))
      return fetchRawWithRetry<T>(url, options, retries - 1, attempt + 1)
    }
    throw err
  }
}

export async function wcFetch<T>(path: string, params: Record<string, string | number | boolean | undefined> = {}): Promise<T> {
  const config = useRuntimeConfig()

  const searchParams = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      searchParams.set(key, String(value))
    }
  }

  const url = `${config.wpUrl}/wp-json/wc/v3/${path}?${searchParams.toString()}`
  const auth = Buffer.from(`${config.wcConsumerKey}:${config.wcConsumerSecret}`).toString('base64')

  return fetchWithRetry<T>(url, {
    timeout: 10000,
    headers: {
      Authorization: `Basic ${auth}`,
    },
  })
}

export async function wcFetchRaw<T>(path: string, params: Record<string, string | number | boolean | undefined> = {}): Promise<{ data: T; total: number; totalPages: number }> {
  const config = useRuntimeConfig()

  const searchParams = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      searchParams.set(key, String(value))
    }
  }

  const url = `${config.wpUrl}/wp-json/wc/v3/${path}?${searchParams.toString()}`
  const auth = Buffer.from(`${config.wcConsumerKey}:${config.wcConsumerSecret}`).toString('base64')

  const response = await fetchRawWithRetry<T>(url, {
    timeout: 10000,
    headers: {
      Authorization: `Basic ${auth}`,
    },
  })

  return {
    data: response._data as T,
    total: parseInt(response.headers.get('x-wp-total') || '0', 10),
    totalPages: parseInt(response.headers.get('x-wp-totalpages') || '1', 10),
  }
}

/** WC REST API call with a JSON body (for PUT/POST with data) */
export async function wcFetchWithBody<T>(path: string, method: 'POST' | 'PUT', body: Record<string, unknown>): Promise<T> {
  const config = useRuntimeConfig()
  const url = `${config.wpUrl}/wp-json/wc/v3/${path}`
  const auth = Buffer.from(`${config.wcConsumerKey}:${config.wcConsumerSecret}`).toString('base64')

  return fetchWithRetry<T>(url, {
    method,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${auth}`,
    },
    body,
  })
}

export async function wpFetch<T>(path: string, params: Record<string, string | number | boolean | undefined> = {}): Promise<T> {
  const config = useRuntimeConfig()

  const searchParams = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      searchParams.set(key, String(value))
    }
  }

  const url = `${config.wpUrl}/wp-json/wp/v2/${path}?${searchParams.toString()}`

  return fetchWithRetry<T>(url, { timeout: 10000 })
}
