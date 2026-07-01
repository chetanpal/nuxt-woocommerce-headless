// GET /api/auth/orders — Fetch orders for the authenticated customer (JWT from cookie)
// Searches by both WC customer ID and billing email to catch guest checkout orders.

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const token = getCookie(event, 'mr_auth_token')

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  try {
    // Validate token and get user info
    const wpUser = await $fetch<{ id: number; email: string }>(`${config.wpUrl}/wp-json/wp/v2/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 10000,
    })

    // Fetch WC customer to get the correct customer ID + email
    const auth = Buffer.from(`${config.wcConsumerKey}:${config.wcConsumerSecret}`).toString('base64')

    let customerId = wpUser.id
    let customerEmail = wpUser.email

    try {
      const wcCustomer = await $fetch<{ id: number; email: string }>(`${config.wpUrl}/wp-json/wc/v3/customers/${wpUser.id}`, {
        headers: { Authorization: `Basic ${auth}` },
        timeout: 10000,
      })
      customerId = wcCustomer.id
      customerEmail = wcCustomer.email || wpUser.email
    }
    catch {
      // WC customer may not exist yet — use WP user data
    }

    // Fetch orders by customer ID and email in parallel
    const [ordersByCustomer, ordersByEmail] = await Promise.all([
      wcFetch<Record<string, unknown>[]>('orders', {
        customer: customerId,
        per_page: 20,
        orderby: 'date',
        order: 'desc',
      }),
      customerEmail
        ? wcFetch<Record<string, unknown>[]>('orders', {
            search: customerEmail,
            per_page: 20,
            orderby: 'date',
            order: 'desc',
          }).catch(() => [] as Record<string, unknown>[])
        : Promise.resolve([] as Record<string, unknown>[]),
    ])

    // Merge and deduplicate by order ID
    const allOrders = [...ordersByCustomer, ...ordersByEmail]
    const seen = new Set<number>()
    const uniqueOrders = allOrders.filter((order) => {
      const id = order.id as number
      if (seen.has(id)) return false
      seen.add(id)
      return true
    })

    // Sort by date descending
    uniqueOrders.sort((a, b) => {
      const dateA = new Date(a.date_created as string).getTime()
      const dateB = new Date(b.date_created as string).getTime()
      return dateB - dateA
    })

    return uniqueOrders
  }
  catch (err) {
    // If it's already an H3 error, rethrow
    if (err && typeof err === 'object' && 'statusCode' in err) throw err
    throw createError({ statusCode: 500, statusMessage: 'Failed to fetch orders' })
  }
})
