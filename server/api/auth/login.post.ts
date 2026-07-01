// POST /api/auth/login — Authenticate via JWT Auth plugin, store token in httpOnly cookie
// Then fetch customer profile from WC REST API to return full customer data

interface LoginBody {
  email: string
  password: string
}

interface JwtResponse {
  token: string
  user_email: string
  user_nicename: string
  user_display_name: string
}

export default defineEventHandler(async (event) => {
  rateLimit(event, 'auth:login', { max: 5, window: 60 })

  const config = useRuntimeConfig()
  const body = await readBody<LoginBody>(event)

  if (!body?.email || !body?.password) {
    throw createError({ statusCode: 400, statusMessage: 'Email and password are required' })
  }

  try {
    // 1. Authenticate with WordPress JWT Auth plugin
    const jwt = await $fetch<JwtResponse>(`${config.wpUrl}/wp-json/jwt-auth/v1/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: { username: body.email, password: body.password },
      timeout: 10000,
    })

    // 2. Store JWT in httpOnly cookie (never exposed to client JS)
    setCookie(event, 'mr_auth_token', jwt.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    })

    // 3. Fetch full customer profile from WooCommerce using the JWT
    const customer = await fetchCustomerByEmail(config, jwt.token, jwt.user_email)

    return { customer }
  }
  catch (error: unknown) {
    const err = error as { statusCode?: number; data?: { message?: string }; message?: string }
    if (err.statusCode === 403 || err.statusCode === 401) {
      throw createError({ statusCode: 401, statusMessage: 'Invalid email or password' })
    }
    throw createError({
      statusCode: err.statusCode ?? 502,
      statusMessage: err.data?.message ?? err.message ?? 'Login failed',
    })
  }
})

async function fetchCustomerByEmail(
  config: { wpUrl: string; wcConsumerKey: string; wcConsumerSecret: string },
  token: string,
  email: string,
) {
  try {
    // First try to get user ID from WP REST API using JWT
    const wpUser = await $fetch<{ id: number; name: string }>(`${config.wpUrl}/wp-json/wp/v2/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 10000,
    })

    // Fetch WC customer by ID
    const auth = Buffer.from(`${config.wcConsumerKey}:${config.wcConsumerSecret}`).toString('base64')
    const customer = await $fetch<Record<string, unknown>>(`${config.wpUrl}/wp-json/wc/v3/customers/${wpUser.id}`, {
      headers: { Authorization: `Basic ${auth}` },
      timeout: 10000,
    })

    const normalized = normalizeCustomer(customer)

    // If billing address is empty, try to get it from the most recent order
    if (!normalized.billing.address_1) {
      try {
        const orders = await wcFetch<Record<string, unknown>[]>('orders', {
          customer: wpUser.id,
          per_page: 1,
          orderby: 'date',
          order: 'desc',
        })
        if (orders.length > 0) {
          const orderBilling = normalizeAddress(orders[0].billing as Record<string, string> | undefined)
          if (orderBilling.address_1) normalized.billing = orderBilling
          if (!normalized.shipping.address_1) {
            const orderShipping = normalizeAddress(orders[0].shipping as Record<string, string> | undefined)
            if (orderShipping.address_1) normalized.shipping = orderShipping
          }
        }
      }
      catch {
        // Non-critical
      }
    }

    return normalized
  }
  catch {
    // Fallback — return minimal customer data from JWT response
    return {
      id: 0,
      email,
      first_name: '',
      last_name: '',
      billing: emptyAddress(),
      shipping: emptyAddress(),
      avatar_url: '',
      date_created: '',
    }
  }
}
