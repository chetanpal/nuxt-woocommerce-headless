export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const slug = getRouterParam(event, 'slug')

  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Post slug is required' })
  }

  if (!config.wpUrl) {
    throw createError({ statusCode: 500, statusMessage: 'WordPress URL is not configured' })
  }

  const url = `${config.wpUrl}/wp-json/wp/v2/posts?slug=${encodeURIComponent(slug)}&_embed=true`

  try {
    const posts = await $fetch<Record<string, unknown>[]>(url, { timeout: 10000 })

    if (!posts || posts.length === 0) {
      throw createError({ statusCode: 404, statusMessage: `Post not found: ${slug}` })
    }

    return normalizePost(posts[0] as Parameters<typeof normalizePost>[0])
  }
  catch (error: unknown) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    const err = error as { message?: string }
    throw createError({
      statusCode: 502,
      statusMessage: err.message ?? 'Failed to fetch post from WordPress',
    })
  }
})
