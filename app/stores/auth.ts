// Auth store — customer authentication state
// JWT is stored in httpOnly cookie (server-side), not in client memory.
// On page load, fetchProfile() verifies the cookie and restores the session.

import { defineStore } from 'pinia'
import type { Customer, LoginCredentials, RegisterPayload } from '~/types/customer'

export const useAuthStore = defineStore('auth', () => {
  const customer = ref<Customer | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const hasFetched = ref(false)

  const isLoggedIn = computed(() => customer.value !== null)
  const customerName = computed(() => {
    if (!customer.value) return ''
    if (customer.value.first_name) {
      return customer.value.last_name
        ? `${customer.value.first_name} ${customer.value.last_name}`
        : customer.value.first_name
    }
    return customer.value.email
  })

  async function login(credentials: LoginCredentials) {
    isLoading.value = true
    error.value = null
    try {
      const data = await $fetch<{ customer: Customer }>('/api/auth/login', {
        method: 'POST',
        body: credentials,
      })
      customer.value = data.customer

      // Re-fetch cart to link anonymous cart session to the logged-in customer
      await _refreshCartAfterAuth()
    }
    catch (err: unknown) {
      const e = err as { data?: { message?: string }; statusMessage?: string }
      error.value = e.data?.message || e.statusMessage || 'Invalid email or password'
      throw err
    }
    finally {
      isLoading.value = false
    }
  }

  async function register(payload: RegisterPayload) {
    isLoading.value = true
    error.value = null
    try {
      const data = await $fetch<{ customer: Customer }>('/api/auth/register', {
        method: 'POST',
        body: payload,
      })
      customer.value = data.customer

      // Re-fetch cart to link anonymous cart session to the new customer
      await _refreshCartAfterAuth()
    }
    catch (err: unknown) {
      const e = err as { data?: { message?: string }; statusMessage?: string }
      error.value = e.data?.message || e.statusMessage || 'Registration failed. Please try again.'
      throw err
    }
    finally {
      isLoading.value = false
    }
  }

  /** Refresh cart after login/register to link session to customer */
  async function _refreshCartAfterAuth() {
    try {
      const cart = useCartStore()
      await cart.fetchCart()
    }
    catch {
      // Non-critical — cart will sync on next page load
    }
  }

  /** Verify existing cookie session and restore customer profile.
   *  Only calls the API if the auth cookie exists — avoids a 401 red error
   *  in the network tab for anonymous visitors. */
  async function fetchProfile() {
    if (hasFetched.value) return

    // Check for auth cookie before making the network call.
    // No cookie = user is not logged in, skip the request entirely.
    const authCookie = useCookie('mr_auth_token')
    if (!authCookie.value) {
      customer.value = null
      hasFetched.value = true
      return
    }

    try {
      const data = await $fetch<{ customer: Customer }>('/api/auth/me')
      customer.value = data.customer
    }
    catch {
      customer.value = null
    }
    finally {
      hasFetched.value = true
    }
  }

  async function logout() {
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    }
    catch {
      // Clear local state even if API fails
    }
    finally {
      customer.value = null
      // Refresh cart to get a new anonymous session
      await _refreshCartAfterAuth()
    }
  }

  function clearError() {
    error.value = null
  }

  return {
    customer,
    isLoading,
    error,
    hasFetched,
    isLoggedIn,
    customerName,
    login,
    register,
    fetchProfile,
    logout,
    clearError,
  }
})
