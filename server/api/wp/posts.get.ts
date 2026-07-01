const ALLOWED_PARAMS = ['page', 'per_page', 'tags', 'search', 'orderby', 'order'] as const

// Cache categories to avoid repeated lookups
let wpCategoryCache: { id: number; slug: string }[] | null = null
let wpCategoryCacheTime = 0
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

async function getWpCategoryIdBySlug(slug: string): Promise<number | undefined> {
  const config = useRuntimeConfig()
  const now = Date.now()
  if (!wpCategoryCache || now - wpCategoryCacheTime > CACHE_TTL) {
    try {
      const cats = await $fetch<{ id: number; slug: string }[]>(
        `${config.wpUrl}/wp-json/wp/v2/categories`,
        { params: { per_page: 100 }, timeout: 10000 },
      )
      wpCategoryCache = cats.map(c => ({ id: c.id, slug: c.slug }))
      wpCategoryCacheTime = now
    }
    catch {
      return undefined
    }
  }
  return wpCategoryCache.find(c => c.slug === slug)?.id
}

export default defineCachedEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)

  if (!config.wpUrl) {
    throw createError({ statusCode: 500, statusMessage: 'WordPress URL is not configured' })
  }

  const params = new URLSearchParams()

  // Always embed for featured images, author info, and terms
  params.set('_embed', 'true')

  for (const key of ALLOWED_PARAMS) {
    const value = query[key]
    if (value !== undefined && value !== '') {
      params.set(key, String(value))
    }
  }

  // Handle category — accept either ID (number) or slug (string)
  const categoryParam = query.category || query.categories
  if (categoryParam !== undefined && categoryParam !== '') {
    const categoryStr = String(categoryParam)
    if (/^\d+$/.test(categoryStr)) {
      params.set('categories', categoryStr)
    }
    else {
      const catId = await getWpCategoryIdBySlug(categoryStr)
      if (catId) {
        params.set('categories', String(catId))
      }
    }
  }

  const url = `${config.wpUrl}/wp-json/wp/v2/posts?${params.toString()}`

  try {
    const response = await $fetch.raw<Record<string, unknown>[]>(url, { timeout: 10000 })
    const raw = response._data || []

    return {
      posts: normalizePosts(raw as Parameters<typeof normalizePosts>[0]),
      total: parseInt(response.headers.get('x-wp-total') || '0', 10),
      totalPages: parseInt(response.headers.get('x-wp-totalpages') || '1', 10),
    }
  }
  catch (error: unknown) {
    const err = error as { statusCode?: number; statusMessage?: string; message?: string }
    throw createError({
      statusCode: err.statusCode ?? 502,
      statusMessage: err.statusMessage ?? err.message ?? 'Failed to fetch posts from WordPress',
    })
  }
}, {
  maxAge: 300,
  getKey: (event) => {
    const q = getQuery(event)
    return `posts:${JSON.stringify(q)}`
  },
})
