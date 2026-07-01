// GET /api/cart — Fetch current cart from WC Store API
export default defineEventHandler(async (event) => {
  try {
    const raw = await storeApiFetch(event, 'cart')
    return normalizeCartResponse(raw as Parameters<typeof normalizeCartResponse>[0])
  }
  catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string }
    throw createError({
      statusCode: err.statusCode ?? 502,
      statusMessage: err.message ?? 'Failed to fetch cart',
    })
  }
})
