<script setup lang="ts">
import type { Order } from '~/types/customer'

definePageMeta({ middleware: ['auth'] })

const { public: { siteName } } = useRuntimeConfig()
useSeo({
  title: 'Account',
  description: `Your ${siteName} account.`,
})

const auth = useAuthStore()

async function handleLogout() {
  await auth.logout()
  await navigateTo('/account/login')
}

const { data: orders, pending } = await useAsyncData(
  'recent-orders',
  () => $fetch<Order[]>('/api/auth/orders').catch(() => []),
  { default: () => [] },
)

const recentOrders = computed(() => (orders.value || []).slice(0, 3))

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
</script>

<template>
  <main class="account-page">
    <div class="account-page__header">
      <div>
        <span class="account-page__label">Account</span>
        <h1 class="account-page__title">Hello, {{ auth.customerName || 'Guest' }}</h1>
      </div>
      <button class="account-page__signout link-underline" @click="handleLogout">
        Sign out
      </button>
    </div>

    <div class="account-page__content">
      <AccountSidebar />

      <div class="account-page__main">
        <h2 class="account-page__section-title">Recent orders</h2>

        <template v-if="pending">
          <UiSkeletonText v-for="i in 2" :key="i" :lines="2" />
        </template>

        <template v-else-if="recentOrders.length">
          <div class="recent-orders">
            <NuxtLink
              v-for="order in recentOrders"
              :key="order.id"
              :to="`/account/orders/${order.id}`"
              class="recent-orders__item"
            >
              <div class="recent-orders__info">
                <span class="recent-orders__number">Order #{{ order.id }}</span>
                <span class="recent-orders__date">{{ formatDate(order.date_created) }}</span>
              </div>
              <div class="recent-orders__details">
                <span class="recent-orders__status" :class="`recent-orders__status--${order.status}`">
                  {{ order.status }}
                </span>
                <span class="recent-orders__total">{{ formatCurrency(parseFloat(order.total)) }}</span>
              </div>
            </NuxtLink>
          </div>
          <NuxtLink to="/account/orders" class="account-page__view-all link-underline">
            View all orders
          </NuxtLink>
        </template>

        <p v-else class="account-page__placeholder">You haven't placed any orders yet.</p>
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

  &__section-title {
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    margin: 0 0 18px;
    color: var(--muted);
  }

  &__placeholder {
    color: var(--muted);
    font-size: 14px;
  }

  &__view-all {
    display: inline-block;
    margin-top: 16px;
    font-size: 13px;
    color: var(--accent);
  }
}

.recent-orders {
  display: flex;
  flex-direction: column;
  gap: 1px;
  background: var(--line);

  &__item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    padding: 18px 0;
    background: var(--paper);
    text-decoration: none;
    color: inherit;

    &:hover { background: var(--paper2); }
  }

  &__info {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__number {
    font-weight: 600;
    font-size: 14px;
  }

  &__date {
    font-size: 12px;
    color: var(--muted);
  }

  &__details {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &__status {
    font-size: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 4px 10px;
    background: var(--sand);

    &--completed { color: var(--accent); }
    &--processing { color: #B8860B; }
    &--cancelled { color: #8B2E2E; }
  }

  &__total {
    font-weight: 600;
    font-size: 14px;
  }
}
</style>
