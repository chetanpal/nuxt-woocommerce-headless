// Wishlist sync — merges localStorage wishlist with WP user meta on login.
// On login: fetch server wishlist → merge with local → save back to server.
// On logout: wishlist stays in localStorage (anonymous).

export function useWishlistSync() {
  const auth = useAuthStore()
  const wishlist = useWishlistStore()

  async function syncOnLogin() {
    if (!auth.isLoggedIn || !auth.customer?.id) return

    try {
      // Fetch server-side wishlist for this customer
      const data = await $fetch<{ wishlist: number[] }>('/api/auth/wishlist')
      const serverIds = data.wishlist || []

      // Merge local + server (union of both)
      if (serverIds.length > 0) {
        wishlist.mergeWithServer(serverIds)
      }

      // Save merged wishlist back to server
      if (wishlist.items.length > 0) {
        await $fetch('/api/auth/wishlist', {
          method: 'PUT',
          body: { items: wishlist.items },
        })
      }
    }
    catch {
      // Non-critical — local wishlist still works
    }
  }

  // Watch for login state changes
  watch(() => auth.isLoggedIn, (loggedIn) => {
    if (loggedIn) {
      syncOnLogin()
    }
  })

  return { syncOnLogin }
}
