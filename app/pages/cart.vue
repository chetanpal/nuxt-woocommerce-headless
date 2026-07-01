<script setup lang="ts">
const { public: { siteName } } = useRuntimeConfig()
useSeo({
  title: 'Your Bag',
  description: `Review your shopping bag at ${siteName}.`,
})

const cart = useCartStore()

// Re-fetch cart if not already loaded by init plugin
onMounted(() => {
  if (!cart.hasFetched) cart.fetchCart()
})
</script>

<template>
  <main class="cart-page">
    <div class="cart-page__header">
      <div class="cart-page__header-left">
        <h1 class="cart-page__title">Your Bag</h1>
        <span v-if="cart.itemCount > 0" class="cart-page__count">{{ cart.itemCount }} {{ cart.itemCount === 1 ? 'item' : 'items' }}</span>
      </div>
      <NuxtLink to="/shop" class="cart-page__continue-link link-underline">
        Continue shopping
      </NuxtLink>
    </div>

    <!-- Loading skeleton on initial fetch -->
    <div v-if="!cart.hasFetched && cart.isLoading" class="cart-page__content">
      <div class="cart-page__items">
        <div v-for="i in 3" :key="i" class="cart-page__skeleton-item">
          <div class="skeleton-pulse skeleton-image" />
          <div class="skeleton-body">
            <div class="skeleton-pulse skeleton-line skeleton-line--title" />
            <div class="skeleton-pulse skeleton-line skeleton-line--short" />
            <div class="skeleton-pulse skeleton-line skeleton-line--price" />
          </div>
        </div>
      </div>
      <div class="cart-page__sidebar">
        <div class="cart-page__skeleton-summary">
          <div class="skeleton-pulse skeleton-line skeleton-line--title" />
          <div class="skeleton-pulse skeleton-line" />
          <div class="skeleton-pulse skeleton-line" />
          <div class="skeleton-pulse skeleton-line skeleton-line--title" />
          <div class="skeleton-pulse skeleton-line skeleton-line--btn" />
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="cart.isEmpty" class="cart-page__empty">
      <p>Your bag is empty</p>
      <NuxtLink to="/shop" class="cart-page__shop-btn">Continue shopping</NuxtLink>
    </div>

    <!-- Cart content -->
    <div v-else class="cart-page__content">
      <div class="cart-page__items">
        <CartItem
          v-for="item in cart.items"
          :key="item.key"
          :item="item"
          @update-qty="(key, qty) => cart.updateItemQuantity(key, qty)"
          @remove="(key) => cart.removeItem(key)"
        />
      </div>

      <div class="cart-page__sidebar">
        <CartFreeShippingBar
          v-if="cart.hasFreeShippingThreshold"
          :progress="cart.freeShippingProgress"
          :remaining="cart.freeShippingRemaining"
        />
        <CartSummary
          :subtotal="cart.totals.subtotal"
          :shipping="cart.totals.shipping"
          :shipping-label="cart.shippingMethodName"
          :discount="cart.totals.discount"
          :tax="cart.totals.tax"
          :total="cart.totals.total"
          :has-items="!cart.isEmpty"
        />
        <CartCouponInput
          :applied-coupon="cart.coupons[0]?.code"
          :discount-amount="cart.totals.discount"
          @apply="(code) => cart.applyCoupon(code)"
          @remove="cart.coupons[0] && cart.removeCoupon(cart.coupons[0].code)"
        />
      </div>
    </div>
  </main>
</template>

<style scoped lang="scss">
.cart-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: clamp(28px, 4vw, 56px) var(--gutter) clamp(48px, 6vw, 88px);

  &__header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 36px;
  }

  &__header-left {
    display: flex;
    align-items: baseline;
    gap: 16px;
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(36px, 5vw, 64px);
    margin: 0;
    letter-spacing: -0.01em;
  }

  &__count {
    font-family: var(--font-body);
    font-size: 13px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
  }

  &__continue-link {
    font-family: var(--font-body);
    font-size: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--muted);
    text-decoration: none;
    transition: color 0.2s ease;

    &:hover {
      color: var(--ink);
    }
  }

  &__empty {
    padding: 80px 0;
    text-align: center;

    p {
      font-size: 13px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--muted);
      margin: 0 0 24px;
    }
  }

  &__shop-btn {
    display: inline-block;
    background: var(--accent);
    color: var(--paper);
    border: none;
    padding: 16px 34px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    text-decoration: none;
    transition: background 0.2s ease;

    &:hover {
      background: var(--ink);
    }
  }

  &__content {
    display: flex;
    flex-wrap: wrap;
    gap: clamp(28px, 4vw, 56px);
    align-items: flex-start;
  }

  &__items {
    flex: 1 1 480px;
  }

  &__sidebar {
    flex: 1 1 300px;
    max-width: 380px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    position: sticky;
    top: 100px;

    @media (max-width: 860px) {
      max-width: 100%;
      position: static;
    }
  }

  // Skeleton loading states
  &__skeleton-item {
    display: flex;
    gap: 20px;
    padding: 28px 0;
    border-bottom: 1px solid var(--line);

    &:first-child {
      border-top: 1px solid var(--line);
    }
  }

  &__skeleton-summary {
    background: var(--card);
    border: 1px solid var(--line);
    padding: 30px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
}

@keyframes skeleton-shimmer {
  0% { opacity: 0.4; }
  50% { opacity: 0.7; }
  100% { opacity: 0.4; }
}

.skeleton-pulse {
  background: var(--line);
  border-radius: 4px;
  animation: skeleton-shimmer 1.4s ease-in-out infinite;
}

.skeleton-image {
  flex-shrink: 0;
  width: 108px;
  height: 144px;
}

.skeleton-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.skeleton-line {
  height: 14px;
  width: 100%;

  &--title { width: 60%; height: 18px; }
  &--short { width: 40%; }
  &--price { width: 30%; height: 16px; margin-top: auto; }
  &--btn { height: 48px; width: 100%; margin-top: 8px; }
}
</style>
