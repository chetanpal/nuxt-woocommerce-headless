// PUT /api/cart/update — Update item quantity in cart via WC Store API
export default defineEventHandler(async (event) => {
  const body = await readBody<{ key: string; quantity: number }>(event)

  if (!body.key || body.quantity === undefined) {
    throw createError({ statusCode: 400, statusMessage: 'key and quantity are required' })
  }

  try {
    // update-item returns the full cart
    const raw = await storeApiFetch(event, 'cart/update-item', {
      method: 'POST',
      body: { key: body.key, quantity: body.quantity },
    })
    return normalizeCartResponse(raw as Parameters<typeof normalizeCartResponse>[0])
  }
  catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string }
    throw createError({
      statusCode: err.statusCode ?? 502,
      statusMessage: err.message ?? 'Failed to update cart item',
    })
  }
})
