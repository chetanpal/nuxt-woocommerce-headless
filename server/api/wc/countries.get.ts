// GET /api/wc/countries — Fetch WooCommerce allowed countries with states
// Returns the selling countries configured in WooCommerce settings

interface WcCountry {
  code: string
  name: string
  states: { code: string; name: string }[]
}

export default defineEventHandler(async () => {
  try {
    const countries = await wcFetch<WcCountry[]>('data/countries')

    return countries.map(c => ({
      code: c.code,
      name: c.name,
      states: (c.states || []).map(s => ({
        code: s.code,
        name: s.name,
      })),
    }))
  }
  catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string }
    throw createError({
      statusCode: err.statusCode ?? 502,
      statusMessage: err.message ?? 'Failed to fetch countries',
    })
  }
})
