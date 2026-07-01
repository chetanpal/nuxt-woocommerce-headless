// POST /api/cart/select-shipping-rate — Select a shipping rate for the cart

interface SelectShippingBody {
  rate_id: string
  package_id?: number
}

export default defineEventHandler(async (event) => {
  const body = await readBody<SelectShippingBody>(event)

  if (!body.rate_id) {
    throw createError({ statusCode: 400, statusMessage: 'rate_id is required' })
  }

  try {
    const raw = await storeApiFetch(event, 'cart/select-shipping-rate', {
      method: 'POST',
      body: {
        rate_id: body.rate_id,
        package_id: body.package_id ?? 0,
      },
    })
    return normalizeCartResponse(raw as Parameters<typeof normalizeCartResponse>[0])
  }
  catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string }
    throw createError({
      statusCode: err.statusCode ?? 502,
      statusMessage: err.message ?? 'Failed to select shipping rate',
    })
  }
})
