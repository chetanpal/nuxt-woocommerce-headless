// DELETE /api/cart/remove — Remove item from cart via WC Store API
export default defineEventHandler(async (event) => {
  const body = await readBody<{ key: string }>(event)

  if (!body.key) {
    throw createError({ statusCode: 400, statusMessage: 'key is required' })
  }

  try {
    // remove-item returns the full cart
    const raw = await storeApiFetch(event, 'cart/remove-item', {
      method: 'POST',
      body: { key: body.key },
    })
    return normalizeCartResponse(raw as Parameters<typeof normalizeCartResponse>[0])
  }
  catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string }
    throw createError({
      statusCode: err.statusCode ?? 502,
      statusMessage: err.message ?? 'Failed to remove cart item',
    })
  }
})
