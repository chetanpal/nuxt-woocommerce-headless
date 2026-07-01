// Simple in-memory rate limiter for newsletter signups
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute
const RATE_LIMIT_MAX = 3 // max 3 requests per minute per IP

export default defineEventHandler(async (event) => {
  // Rate limit by IP
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const now = Date.now()
  const entry = rateLimitMap.get(ip)

  if (entry && now < entry.resetAt) {
    if (entry.count >= RATE_LIMIT_MAX) {
      throw createError({ statusCode: 429, statusMessage: 'Too many requests. Please try again later.' })
    }
    entry.count++
  }
  else {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW })
  }

  // Evict stale entries periodically (prevent memory leak)
  if (rateLimitMap.size > 10000) {
    for (const [key, val] of rateLimitMap) {
      if (now > val.resetAt) rateLimitMap.delete(key)
    }
  }

  const { email } = await readBody<{ email: string }>(event)

  if (!email || !email.includes('@')) {
    throw createError({ statusCode: 400, statusMessage: 'Valid email is required' })
  }

  // TODO: Integrate with Mailchimp, ConvertKit, or preferred provider
  // Example:
  // await $fetch('https://api.mailchimp.com/3.0/lists/{list_id}/members', {
  //   method: 'POST',
  //   headers: { Authorization: `Bearer ${config.newsletterApiKey}` },
  //   body: { email_address: email, status: 'subscribed' },
  // })

  return { success: true }
})
