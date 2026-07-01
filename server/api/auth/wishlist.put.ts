// PUT /api/auth/wishlist — Save wishlist to WP user meta

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const token = getCookie(event, 'mr_auth_token')

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const body = await readBody<{ items: number[] }>(event)
  const items = body?.items || []

  try {
    const user = await $fetch<{ id: number }>(`${config.wpUrl}/wp-json/wp/v2/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 10000,
    })

    await $fetch(`${config.wpUrl}/wp-json/wp/v2/users/${user.id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: { meta: { mr_wishlist: JSON.stringify(items) } },
      timeout: 10000,
    })

    return { success: true }
  }
  catch {
    throw createError({ statusCode: 500, statusMessage: 'Failed to save wishlist' })
  }
})
