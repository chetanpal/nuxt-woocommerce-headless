export default defineEventHandler(async (event) => {
  rateLimit(event, 'auth:forgot', { max: 3, window: 300 })

  const config = useRuntimeConfig()
  const { email } = await readBody<{ email: string }>(event)

  if (!email) {
    throw createError({ statusCode: 400, statusMessage: 'Email is required' })
  }

  // Fire and forget — never reveal whether email exists
  try {
    await $fetch(`${config.wpUrl}/wp-json/custom/v1/lost-password`, {
      method: 'POST',
      body: { email },
    })
  }
  catch {
    // Silently ignore — don't leak account existence
  }

  return { success: true, message: 'If an account exists, a reset link has been sent.' }
})
