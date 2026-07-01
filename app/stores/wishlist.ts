// Wishlist store — persisted to localStorage via pinia-plugin-persistedstate.
// When user logs in, sync with WP user meta.

import { defineStore } from 'pinia'

export const useWishlistStore = defineStore('wishlist', () => {
  const items = ref<number[]>([]) // Product IDs

  const count = computed(() => items.value.length)

  function isWishlisted(productId: number): boolean {
    return items.value.includes(productId)
  }

  function toggle(productId: number) {
    if (isWishlisted(productId)) {
      items.value = items.value.filter(id => id !== productId)
    }
    else {
      items.value.push(productId)
    }
  }

  function add(productId: number) {
    if (!isWishlisted(productId)) {
      items.value.push(productId)
    }
  }

  function remove(productId: number) {
    items.value = items.value.filter(id => id !== productId)
  }

  function clear() {
    items.value = []
  }

  // Merge server wishlist with local (used after login)
  function mergeWithServer(serverIds: number[]) {
    const merged = new Set([...items.value, ...serverIds])
    items.value = Array.from(merged)
  }

  return {
    items,
    count,
    isWishlisted,
    toggle,
    add,
    remove,
    clear,
    mergeWithServer,
  }
}, {
  persist: true,
})
