// POST /api/cart/coupons — Apply coupon to cart via WC Store API
export default defineEventHandler(async (event) => {
  const body = await readBody<{ code: string }>(event)

  if (!body.code) {
    throw createError({ statusCode: 400, statusMessage: 'Coupon code is required' })
  }

  try {
    // apply-coupon returns the full cart
    const raw = await storeApiFetch(event, 'cart/apply-coupon', {
      method: 'POST',
      body: { code: body.code },
    })
    const normalized = normalizeCartResponse(raw as Parameters<typeof normalizeCartResponse>[0])
    return { coupons: normalized.coupons, totals: normalized.totals }
  }
  catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string }
    throw createError({
      statusCode: err.statusCode ?? 400,
      statusMessage: err.message ?? 'Invalid coupon code',
    })
  }
})
