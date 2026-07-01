// GET /api/auth/wishlist — Fetch wishlist from WP user meta

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const token = getCookie(event, 'mr_auth_token')

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  try {
    const user = await $fetch<{ id: number; meta?: { mr_wishlist?: string } }>(`${config.wpUrl}/wp-json/wp/v2/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      params: { context: 'edit' },
      timeout: 10000,
    })

    const wishlistStr = user.meta?.mr_wishlist || '[]'
    const wishlist = JSON.parse(wishlistStr) as number[]

    return { wishlist }
  }
  catch {
    return { wishlist: [] }
  }
})
