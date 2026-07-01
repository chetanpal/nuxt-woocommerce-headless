import { getRouterParam, createError } from 'h3'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const slug = getRouterParam(event, 'slug')

  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Page slug is required' })
  }

  if (!config.wpUrl) {
    throw createError({ statusCode: 500, statusMessage: 'WordPress URL is not configured' })
  }

  const url = `${config.wpUrl}/wp-json/wp/v2/pages?slug=${encodeURIComponent(slug)}&_embed=true`

  try {
    const pages = await $fetch<Record<string, unknown>[]>(url, { timeout: 10000 })

    if (!pages || pages.length === 0) {
      throw createError({ statusCode: 404, statusMessage: `Page not found: ${slug}` })
    }

    return pages[0]
  } catch (error: unknown) {
    const err = error as { statusCode?: number; statusMessage?: string; message?: string }
    if (err.statusCode === 404) throw error
    throw createError({
      statusCode: err.statusCode ?? 502,
      statusMessage: err.statusMessage ?? err.message ?? 'Failed to fetch page from WordPress',
    })
  }
})
