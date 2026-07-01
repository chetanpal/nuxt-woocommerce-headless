// POST /api/auth/register — Create WC customer, then auto-login via JWT

export default defineEventHandler(async (event) => {
  rateLimit(event, 'auth:register', { max: 3, window: 60 })

  const config = useRuntimeConfig()
  const body = await readBody<{
    email: string
    password: string
    first_name: string
    last_name: string
  }>(event)

  if (!body.email || !body.password) {
    throw createError({ statusCode: 400, statusMessage: 'Email and password are required' })
  }

  try {
    // 1. Create WooCommerce customer
    const auth = Buffer.from(`${config.wcConsumerKey}:${config.wcConsumerSecret}`).toString('base64')

    const wcCustomer = await $fetch<Record<string, unknown>>(`${config.wpUrl}/wp-json/wc/v3/customers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${auth}`,
      },
      body: {
        email: body.email,
        password: body.password,
        first_name: body.first_name || '',
        last_name: body.last_name || '',
      },
      timeout: 10000,
    })

    // 2. Auto-login via JWT to get a token
    const jwt = await $fetch<{ token: string }>(`${config.wpUrl}/wp-json/jwt-auth/v1/token`, {
      method: 'POST',
      body: { username: body.email, password: body.password },
      timeout: 10000,
    })

    // 3. Store JWT in httpOnly cookie
    setCookie(event, 'mr_auth_token', jwt.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    // 4. Return normalized customer
    return { customer: normalizeCustomer(wcCustomer) }
  }
  catch (err: unknown) {
    const e = err as { statusCode?: number; data?: { message?: string }; message?: string }
    const msg = e.data?.message || e.message || 'Registration failed'
    throw createError({ statusCode: e.statusCode || 400, statusMessage: msg })
  }
})
