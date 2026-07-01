// Simple in-memory rate limiter for server API routes.
// Tracks requests per IP within a sliding window.

interface RateLimitEntry {
  count: number
  resetAt: number
}

const store = new Map<string, RateLimitEntry>()

// Clean up expired entries periodically (every 5 minutes)
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of store) {
    if (now > entry.resetAt) store.delete(key)
  }
}, 5 * 60 * 1000)

interface RateLimitOptions {
  /** Max requests per window */
  max: number
  /** Window in seconds */
  window: number
}

/**
 * Check rate limit for the given event.
 * Throws 429 if limit exceeded.
 */
export function rateLimit(event: Parameters<typeof getRequestIP>[0], key: string, options: RateLimitOptions) {
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const storeKey = `${key}:${ip}`
  const now = Date.now()

  const entry = store.get(storeKey)

  if (!entry || now > entry.resetAt) {
    store.set(storeKey, { count: 1, resetAt: now + options.window * 1000 })
    return
  }

  entry.count++

  if (entry.count > options.max) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many requests. Please try again later.',
    })
  }
}
