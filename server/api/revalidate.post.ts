// POST /api/revalidate — On-demand ISR revalidation webhook.
// Triggered by WordPress on publish/update of posts, products, or pages.
// Purges Nuxt server-side cache for the specified paths.

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)
  const secret = query.secret as string || getHeader(event, 'x-revalidation-secret')

  if (!secret || secret !== config.revalidationSecret) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid revalidation secret' })
  }

  const body = await readBody<{
    paths?: string[]
    post_type?: string
    post_id?: number
    slug?: string
  }>(event)

  // Build list of paths to purge
  const pathsToPurge: string[] = []

  if (body?.paths?.length) {
    pathsToPurge.push(...body.paths)
  }

  // Auto-detect paths from WordPress webhook payload
  if (body?.post_type && body?.slug) {
    const typeMap: Record<string, string> = {
      product: `/product/${body.slug}`,
      post: `/blog/${body.slug}`,
      page: `/${body.slug}`,
      editorial: `/editorial/${body.slug}`,
      lookbook: `/lookbook/${body.slug}`,
    }
    const path = typeMap[body.post_type]
    if (path) pathsToPurge.push(path)

    // Also purge listing pages
    if (body.post_type === 'product') {
      pathsToPurge.push('/shop', '/')
    }
    else if (body.post_type === 'post') {
      pathsToPurge.push('/blog')
    }
  }

  // Purge Nuxt's server-side cache (nitro storage)
  const storage = useStorage('cache')
  let purgedCount = 0

  for (const path of pathsToPurge) {
    // Nitro caches route responses with keys like "nitro:routes:default:{path}"
    const cacheKey = `nitro:routes:default:${path}.html`
    const altKey = `nitro:routes:default:${path}`
    try {
      await storage.removeItem(cacheKey)
      await storage.removeItem(altKey)
      purgedCount++
    }
    catch {
      // Key may not exist, that's fine
    }
  }

  return {
    revalidated: true,
    paths: pathsToPurge,
    purged: purgedCount,
    timestamp: Date.now(),
  }
})
