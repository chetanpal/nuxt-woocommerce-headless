// POST /api/cart/update-customer — Update cart shipping/billing address
// This triggers WooCommerce to recalculate shipping rates for the given address

interface UpdateCustomerBody {
  shipping_address: {
    country?: string
    state?: string
    postcode?: string
    city?: string
  }
}

export default defineEventHandler(async (event) => {
  const body = await readBody<UpdateCustomerBody>(event)

  try {
    const raw = await storeApiFetch(event, 'cart/update-customer', {
      method: 'POST',
      body: {
        shipping_address: body.shipping_address || {},
      },
    })
    return normalizeCartResponse(raw as Parameters<typeof normalizeCartResponse>[0])
  }
  catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string }
    throw createError({
      statusCode: err.statusCode ?? 502,
      statusMessage: err.message ?? 'Failed to update customer address',
    })
  }
})
