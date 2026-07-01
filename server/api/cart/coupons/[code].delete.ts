// DELETE /api/cart/coupons/:code — Remove coupon from cart via WC Store API
export default defineEventHandler(async (event) => {
  const code = getRouterParam(event, 'code')

  if (!code) {
    throw createError({ statusCode: 400, statusMessage: 'Coupon code is required' })
  }

  try {
    // remove-coupon returns the full cart
    const raw = await storeApiFetch(event, 'cart/remove-coupon', {
      method: 'POST',
      body: { code },
    })
    const normalized = normalizeCartResponse(raw as Parameters<typeof normalizeCartResponse>[0])
    return { coupons: normalized.coupons, totals: normalized.totals }
  }
  catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string }
    throw createError({
      statusCode: err.statusCode ?? 502,
      statusMessage: err.message ?? 'Failed to remove coupon',
    })
  }
})
