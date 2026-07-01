// GET /api/payment-methods — fetch enabled payment gateways
// Uses WC REST API v3 (server-side with consumer keys) to get all enabled gateways

export default defineEventHandler(async () => {
  const config = useRuntimeConfig()

  try {
    // Try WC REST API v3 first (returns all gateways with enabled status)
    const url = `${config.wpUrl}/wp-json/wc/v3/payment_gateways`
    const raw = await $fetch<Record<string, unknown>[]>(url, {
      headers: {
        Authorization: 'Basic ' + Buffer.from(`${config.wcConsumerKey}:${config.wcConsumerSecret}`).toString('base64'),
      },
      timeout: 10000,
    })

    // Filter to only enabled gateways and normalize
    const methods = (raw || [])
      .filter((gw) => gw.enabled === true)
      .map((gw, i) => ({
        id: gw.id as string,
        title: (gw.title as string) || (gw.method_title as string) || '',
        description: (gw.description as string) || '',
        order: (gw.order as number) || i,
      }))

    return methods
  }
  catch (err) {
    console.error('[payment-methods] WC REST API error, falling back to Store API:', err)

    // Fallback: try WC Store API
    try {
      const storeUrl = `${config.wpUrl}/wp-json/wc/store/v1/payment-gateways`
      const raw = await $fetch<Record<string, unknown>[]>(storeUrl, {
        timeout: 10000,
      })

      return (raw || []).map((gw, i) => ({
        id: gw.id as string,
        title: gw.title as string,
        description: (gw.description as string) || '',
        order: (gw.order as number) || i,
      }))
    }
    catch {
      return [
        { id: 'cod', title: 'Cash on delivery', description: 'Pay with cash upon delivery.', order: 0 },
      ]
    }
  }
})
