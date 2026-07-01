// GET /api/auth/orders/:id — Fetch single order for authenticated customer (JWT from cookie)
// Validates ownership by customer ID or billing email (for guest checkout orders).

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const orderId = getRouterParam(event, 'id')
  const token = getCookie(event, 'mr_auth_token')

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  if (!orderId) {
    throw createError({ statusCode: 400, statusMessage: 'Order ID is required' })
  }

  try {
    // Validate token and get user info
    const wpUser = await $fetch<{ id: number; email: string }>(`${config.wpUrl}/wp-json/wp/v2/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 10000,
    })

    // Get WC customer email for matching
    const auth = Buffer.from(`${config.wcConsumerKey}:${config.wcConsumerSecret}`).toString('base64')
    let customerEmail = wpUser.email
    let customerId = wpUser.id

    try {
      const wcCustomer = await $fetch<{ id: number; email: string }>(`${config.wpUrl}/wp-json/wc/v3/customers/${wpUser.id}`, {
        headers: { Authorization: `Basic ${auth}` },
        timeout: 10000,
      })
      customerId = wcCustomer.id
      customerEmail = wcCustomer.email || wpUser.email
    }
    catch {
      // Use WP user data as fallback
    }

    const order = await wcFetch<{
      customer_id: number
      billing: { email: string }
    }>(`orders/${orderId}`)

    // Verify ownership: by customer ID OR by billing email (guest checkout)
    const ownerByCustomerId = order.customer_id > 0 && order.customer_id === customerId
    const ownerByEmail = customerEmail && order.billing?.email?.toLowerCase() === customerEmail.toLowerCase()

    if (!ownerByCustomerId && !ownerByEmail) {
      throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }

    return order
  }
  catch (err) {
    if (err && typeof err === 'object' && 'statusCode' in err) throw err
    throw createError({ statusCode: 500, statusMessage: 'Failed to fetch order' })
  }
})
