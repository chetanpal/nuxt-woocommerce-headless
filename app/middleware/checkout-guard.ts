export default defineNuxtRouteMiddleware(() => {
  // On SSR or before cart is hydrated, allow navigation
  // The checkout page will handle empty cart state after hydration
  if (import.meta.server) return

  const cart = useCartStore()

  // Only redirect if cart has been fetched and is empty
  if (cart.hasFetched && !cart.items.length) {
    return navigateTo('/cart')
  }
})
