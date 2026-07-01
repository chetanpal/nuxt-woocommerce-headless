// POST /api/cart/add — Add item to cart via WC Store API
export default defineEventHandler(async (event) => {
  const body = await readBody<{
    productId: number
    quantity?: number
    variation?: { attribute: string; value: string }[]
  }>(event)

  if (!body.productId) {
    throw createError({ statusCode: 400, statusMessage: 'productId is required' })
  }

  const requestBody: Record<string, unknown> = {
    id: body.productId,
    quantity: body.quantity || 1,
  }

  // Map variation attributes to WC Store API format
  if (body.variation?.length) {
    requestBody.variation = body.variation.map(v => ({
      attribute: v.attribute,
      value: v.value,
    }))
  }

  try {
    // add-item returns the full cart in the response
    const raw = await storeApiFetch(event, 'cart/add-item', {
      method: 'POST',
      body: requestBody,
    })
    return normalizeCartResponse(raw as Parameters<typeof normalizeCartResponse>[0])
  }
  catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string }
    throw createError({
      statusCode: err.statusCode ?? 502,
      statusMessage: err.message ?? 'Failed to add item to cart',
    })
  }
})
