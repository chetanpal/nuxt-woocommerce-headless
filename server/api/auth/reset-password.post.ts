// POST /api/auth/reset-password — Reset password using WP reset key + login
// WordPress sends reset links with: ?key=XXXX&login=username
// This endpoint validates the key and sets the new password.

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody<{
    key: string
    login: string
    password: string
  }>(event)

  if (!body.key || !body.login || !body.password) {
    throw createError({ statusCode: 400, statusMessage: 'Reset key, login, and new password are required' })
  }

  if (body.password.length < 8) {
    throw createError({ statusCode: 400, statusMessage: 'Password must be at least 8 characters' })
  }

  try {
    // Use WP REST API to validate reset key and set new password
    await $fetch(`${config.wpUrl}/wp-json/custom/v1/reset-password`, {
      method: 'POST',
      body: {
        key: body.key,
        login: body.login,
        password: body.password,
      },
      timeout: 10000,
    })

    return { success: true, message: 'Password has been reset successfully.' }
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }; statusCode?: number; message?: string }
    throw createError({
      statusCode: e.statusCode || 400,
      statusMessage: e.data?.message || e.message || 'Invalid or expired reset link. Please request a new one.',
    })
  }
})
