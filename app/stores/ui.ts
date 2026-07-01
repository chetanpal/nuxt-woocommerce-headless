// UI store — controls global UI state (drawers, menus, toasts)

import { defineStore } from 'pinia'

export interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
  duration?: number
}

export const useUiStore = defineStore('ui', () => {
  // Drawer / menu state
  const isCartDrawerOpen = ref(false)
  const isMobileMenuOpen = ref(false)

  // Toast notifications
  const toasts = ref<Toast[]>([])

  function openCartDrawer() {
    isMobileMenuOpen.value = false
    isCartDrawerOpen.value = true
  }

  function closeCartDrawer() {
    isCartDrawerOpen.value = false
  }

  function toggleMobileMenu() {
    isCartDrawerOpen.value = false
    isMobileMenuOpen.value = !isMobileMenuOpen.value
  }

  function closeMobileMenu() {
    isMobileMenuOpen.value = false
  }

  function closeAll() {
    isCartDrawerOpen.value = false
    isMobileMenuOpen.value = false
  }

  function addToast(message: string, type: Toast['type'] = 'success', duration = 4000) {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2)
    toasts.value.push({ id, message, type, duration })

    if (duration > 0) {
      setTimeout(() => removeToast(id), duration)
    }
  }

  function removeToast(id: string) {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  return {
    isCartDrawerOpen,
    isMobileMenuOpen,
    toasts,
    openCartDrawer,
    closeCartDrawer,
    toggleMobileMenu,
    closeMobileMenu,
    closeAll,
    addToast,
    removeToast,
  }
})
