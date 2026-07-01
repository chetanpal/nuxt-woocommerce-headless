<script setup lang="ts">
import type { NormalizedProduct } from '~/types/product'

definePageMeta({ middleware: ['auth'] })

useSeo({
  title: 'Wishlist',
  description: 'Your saved items.',
})

const auth = useAuthStore()

async function handleLogout() {
  await auth.logout()
  await navigateTo('/account/login')
}

const wishlist = useWishlistStore()
const cart = useCartStore()
const toast = useToast()

const { data: products, pending } = await useAsyncData(
  'wishlist-products',
  async () => {
    if (!wishlist.items.length) return []
    const res = await $fetch<{ products: NormalizedProduct[] }>('/api/wc/products', {
      params: { include: wishlist.items.join(',') },
    })
    return res.products
  },
  { watch: [() => wishlist.items.length] },
)

async function quickAdd(product: NormalizedProduct) {
  try {
    await cart.addItem(product.id)
    toast.success(`${product.name} added to bag`)
  }
  catch {
    toast.error('Failed to add item')
  }
}
</script>

<template>
  <main class="account-page">
    <div class="account-page__header">
      <div>
        <span class="account-page__label">Account</span>
        <h1 class="account-page__title">Wishlist</h1>
      </div>
      <button v-if="auth.isLoggedIn" class="account-page__signout link-underline" @click="handleLogout">
        Sign out
      </button>
    </div>

    <div class="account-page__content">
      <AccountSidebar />

      <div class="account-page__main">
        <div class="wishlist-grid">
          <template v-if="pending">
            <UiSkeletonCard v-for="i in 4" :key="i" />
          </template>
          <template v-else-if="products?.length">
            <ProductCard
              v-for="product in products"
              :key="product.id"
              :product="product"
              @quick-add="quickAdd"
            />
          </template>
          <div v-else class="wishlist-grid__empty">
            <p>Your wishlist is empty.</p>
            <NuxtLink to="/shop" class="account-page__cta">Browse the collection</NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped lang="scss">
.account-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: clamp(28px, 4vw, 56px) var(--gutter) clamp(48px, 6vw, 88px);

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 38px;
  }

  &__label {
    font-size: 11px;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--accent);
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(34px, 5vw, 60px);
    margin: 12px 0 0;
    letter-spacing: -0.01em;
  }

  &__signout {
    background: none;
    border: none;
    cursor: pointer;
    font-family: var(--font-body);
    font-size: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--muted);
  }

  &__content {
    display: flex;
    flex-wrap: wrap;
    gap: clamp(24px, 4vw, 48px);
    align-items: flex-start;
  }

  &__main {
    flex: 1 1 460px;
  }

  &__cta {
    display: inline-block;
    background: var(--accent);
    color: var(--paper);
    padding: 16px 34px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    margin-top: 16px;
  }
}

.wishlist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--grid-gap, 20px);

  &__empty {
    grid-column: 1 / -1;
    text-align: center;
    padding: 80px 0;
    color: var(--muted);
  }
}
</style>
