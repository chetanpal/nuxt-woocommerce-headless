// Protect account routes — redirect to login if unauthenticated.
// Waits for auth session restoration before checking login state
// to avoid false redirects on direct page visits.

export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore()

  // Wait for session restoration if it hasn't completed yet
  if (!auth.hasFetched) {
    await auth.fetchProfile()
  }

  if (!auth.isLoggedIn) {
    return navigateTo(`/account/login?redirect=${encodeURIComponent(to.fullPath)}`)
  }
})
