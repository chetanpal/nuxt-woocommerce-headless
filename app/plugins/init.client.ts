// Initialize client-side state on mount.
// Only fires calls that genuinely need the client (cart session, auth cookie check).
// Currency settings are fetched during SSR — no client call needed.

export default defineNuxtPlugin(() => {
  const auth = useAuthStore()
  const cart = useCartStore()

  // Fire auth + cart in parallel — don't await (non-blocking).
  // auth.fetchProfile() now skips the API call if no auth cookie exists.
  Promise.all([
    auth.fetchProfile(),
    cart.fetchCart(),
  ]).catch(() => {
    // Individual fetches handle their own errors
  })
})
