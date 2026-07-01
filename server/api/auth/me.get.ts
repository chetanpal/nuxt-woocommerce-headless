// GET /api/auth/me — Verify JWT cookie and return customer profile
// Called on app mount to restore session after page refresh

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const token = getCookie(event, 'mr_auth_token')

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Not authenticated' })
  }

  try {
    // Validate token and get user ID in one call
    const wpUser = await $fetch<{ id: number }>(`${config.wpUrl}/wp-json/wp/v2/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 10000,
    })

    // Fetch WC customer profile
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
          const lastOrder = orders[0]
          const orderBilling = normalizeAddress(lastOrder.billing as Record<string, string> | undefined)
          if (orderBilling.address_1) {
            normalized.billing = orderBilling
          }
          // Also fill shipping from order if empty
          if (!normalized.shipping.address_1) {
            const orderShipping = normalizeAddress(lastOrder.shipping as Record<string, string> | undefined)
            if (orderShipping.address_1) {
              normalized.shipping = orderShipping
            }
          }
        }
      }
      catch {
        // Non-critical — proceed without order data
      }
    }

    return { customer: normalized }
  }
  catch {
    // Token expired or invalid — clear cookie
    deleteCookie(event, 'mr_auth_token', { path: '/' })
    throw createError({ statusCode: 401, statusMessage: 'Session expired' })
  }
})
