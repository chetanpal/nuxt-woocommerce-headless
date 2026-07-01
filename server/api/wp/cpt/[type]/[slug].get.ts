// GET /api/wp/cpt/:type/:slug — Fetch a single custom post type entry by slug
// Supports: editorial, lookbook, campaign, store

const ALLOWED_TYPES = ['editorial', 'lookbook', 'campaign', 'store']

export default defineCachedEventHandler(async (event) => {
  const type = getRouterParam(event, 'type')
  const slug = getRouterParam(event, 'slug')

  if (!type || !ALLOWED_TYPES.includes(type)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid content type' })
  }
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Slug is required' })
  }

  try {
    const posts = await wpFetch<Record<string, unknown>[]>(`${type}`, {
      slug,
      _embed: true,
    })

    if (!posts || posts.length === 0) {
      throw createError({ statusCode: 404, statusMessage: `${type} not found: ${slug}` })
    }

    return posts[0]
  }
  catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string }
    if (err.statusCode === 404) throw error
    throw createError({
      statusCode: err.statusCode ?? 502,
      statusMessage: err.message ?? `Failed to fetch ${type}`,
    })
  }
}, {
  maxAge: 600,
  getKey: (event) => `cpt:${getRouterParam(event, 'type')}:${getRouterParam(event, 'slug')}`,
})
