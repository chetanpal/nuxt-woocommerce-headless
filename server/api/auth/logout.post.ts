// POST /api/auth/logout — Clear the auth cookie

export default defineEventHandler((event) => {
  deleteCookie(event, 'mr_auth_token', { path: '/' })
  return { success: true }
})
