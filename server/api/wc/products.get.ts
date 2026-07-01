const ALLOWED_PARAMS = ['page', 'per_page', 'search', 'orderby', 'order', 'include', 'exclude', 'featured'] as const

// Cache categories to avoid repeated lookups
let categoryCache: { id: number; slug: string }[] | null = null
let categoryCacheTime = 0
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

async function getCategoryIdBySlug(slug: string): Promise<number | undefined> {
  const now = Date.now()
  if (!categoryCache || now - categoryCacheTime > CACHE_TTL) {
    try {
      const cats = await wcFetch<{ id: number; slug: string }[]>('products/categories', { per_page: '100' })
      categoryCache = cats.map(c => ({ id: c.id, slug: c.slug }))
      categoryCacheTime = now
    }
    catch {
      return undefined
    }
  }
  return categoryCache.find(c => c.slug === slug)?.id
}

export default defineCachedEventHandler(async (event) => {
  const query = getQuery(event)

  const params: Record<string, string> = {}
  for (const key of ALLOWED_PARAMS) {
    const value = query[key]
    if (value !== undefined && value !== '') {
      params[key] = String(value)
    }
  }

  // Cap per_page to prevent abuse (WC API max is 100)
  if (params.per_page) {
    const pp = parseInt(params.per_page, 10)
    if (isNaN(pp) || pp < 1) params.per_page = '12'
    else if (pp > 100) params.per_page = '100'
  }

  // Handle category — accept either ID (number) or slug (string)
  const categoryParam = query.category
  if (categoryParam !== undefined && categoryParam !== '') {
    const categoryStr = String(categoryParam)
    if (/^\d+$/.test(categoryStr)) {
      // Already an ID
      params.category = categoryStr
    }
    else {
      // It's a slug — resolve to ID
      const catId = await getCategoryIdBySlug(categoryStr)
      if (catId) {
        params.category = String(catId)
      }
    }
  }

  try {
    const { data: raw, total, totalPages } = await wcFetchRaw<Record<string, unknown>[]>('products', params)
    const products = normalizeProducts(raw as Parameters<typeof normalizeProducts>[0])

    return { products, total, totalPages }
  }
  catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string }
    throw createError({
      statusCode: err.statusCode ?? 502,
      statusMessage: err.message ?? 'Failed to fetch products',
    })
  }
}, {
  maxAge: 300, // 5 minutes
  getKey: (event) => {
    const q = getQuery(event)
    return `products:${JSON.stringify(q)}`
  },
})
