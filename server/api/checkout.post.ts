// POST /api/checkout — proxy to WC Store API checkout
// Sends billing/shipping address + payment method to WooCommerce
// If user is logged in, assigns the order to their customer account
// and saves billing/shipping to their WC profile

interface CheckoutBody {
  billing_address: {
    first_name: string
    last_name: string
    address_1: string
    address_2?: string
    city: string
    state: string
    postcode: string
    country: string
    email: string
    phone: string
  }
  shipping_address: {
    first_name: string
    last_name: string
    address_1: string
    address_2?: string
    city: string
    state: string
    postcode: string
    country: string
  }
  payment_method: string
  payment_data?: { key: string; value: string }[]
}

export default defineEventHandler(async (event) => {
  const body = await readBody<CheckoutBody>(event)

  if (!body.billing_address || !body.shipping_address) {
    throw createError({ statusCode: 400, statusMessage: 'Missing address data' })
  }

  // Validate required billing fields
  const requiredBilling = ['first_name', 'last_name', 'address_1', 'city', 'postcode', 'country', 'email'] as const
  for (const field of requiredBilling) {
    if (!body.billing_address[field]?.trim()) {
      throw createError({ statusCode: 400, statusMessage: `Missing billing field: ${field}` })
    }
  }

  // Validate email format server-side
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(body.billing_address.email)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid email address' })
  }

  // Check if user is logged in (JWT cookie)
  const token = getCookie(event, 'mr_auth_token')
  let customerId: number | null = null

  if (token) {
    try {
      const config = useRuntimeConfig()
      const wpUser = await $fetch<{ id: number }>(`${config.wpUrl}/wp-json/wp/v2/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      })
      customerId = wpUser.id
    }
    catch {
      // Token invalid/expired — proceed as guest checkout
    }
  }

  try {
    // WC Store API checkout endpoint
    const result = await storeApiFetch(event, 'checkout', {
      method: 'POST',
      body: {
        billing_address: body.billing_address,
        shipping_address: body.shipping_address,
        payment_method: body.payment_method || 'cod',
        payment_data: body.payment_data || [],
      },
    })

    const order = result as Record<string, unknown>
    const paymentResult = order.payment_result as Record<string, string> | undefined
    const orderId = (order.order_id || order.id) as number

    // If user is logged in, assign order to their account and save their address
    if (customerId && orderId) {
      try {
        // 1. Assign order to customer account
        await wcFetchWithBody(`orders/${orderId}`, 'PUT', {
          customer_id: customerId,
        })

        // 2. Save billing/shipping to customer profile for future checkouts
        await wcFetchWithBody(`customers/${customerId}`, 'PUT', {
          billing: body.billing_address,
          shipping: body.shipping_address,
        })
      }
      catch (err) {
        // Non-critical — order was placed successfully, just not linked
        console.error('[checkout] Failed to link order to customer:', err)
      }
    }

    return {
      success: true,
      orderId,
      orderNumber: order.order_number || orderId,
      status: order.status,
      redirect: paymentResult?.redirect_url || null,
    }
  }
  catch (err: unknown) {
    const error = err as { data?: { message?: string }; statusCode?: number; message?: string }
    console.error('[checkout] WC Store API error:', error.data || error.message)

    throw createError({
      statusCode: error.statusCode || 500,
      statusMessage: error.data?.message || error.message || 'Checkout failed. Please try again.',
    })
  }
})
