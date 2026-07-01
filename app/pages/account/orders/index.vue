<script setup lang="ts">
import type { Order } from '~/types/customer'

definePageMeta({ middleware: ['auth'] })

useSeo({
  title: 'Orders',
  description: 'View your order history.',
})

const auth = useAuthStore()

async function handleLogout() {
  await auth.logout()
  await navigateTo('/account/login')
}

const { data: orders, pending } = await useAsyncData(
  'my-orders',
  () => $fetch<Order[]>('/api/auth/orders'),
)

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
        <h1 class="account-page__title">Orders</h1>
      </div>
      <button v-if="auth.isLoggedIn" class="account-page__signout link-underline" @click="handleLogout">
        Sign out
      </button>
    </div>

    <div class="account-page__content">
      <AccountSidebar />

      <div class="account-page__main">
        <template v-if="pending">
          <UiSkeletonText v-for="i in 3" :key="i" :lines="2" />
        </template>

        <template v-else-if="orders?.length">
          <div class="orders-list">
            <NuxtLink
              v-for="order in orders"
              :key="order.id"
              :to="`/account/orders/${order.id}`"
              class="orders-list__item"
            >
              <div class="orders-list__info">
                <span class="orders-list__number">Order #{{ order.id }}</span>
                <span class="orders-list__date">{{ formatDate(order.date_created) }}</span>
              </div>
              <div class="orders-list__details">
                <span class="orders-list__status" :class="`orders-list__status--${order.status}`">
                  {{ order.status }}
                </span>
                <span class="orders-list__total">{{ formatCurrency(parseFloat(order.total)) }}</span>
              </div>
            </NuxtLink>
          </div>
        </template>

        <div v-else class="account-page__empty">
          <p>You haven't placed any orders yet.</p>
          <NuxtLink to="/shop" class="account-page__cta">Start shopping</NuxtLink>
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

  &__empty {
    text-align: center;
    padding: 80px 0;
    color: var(--muted);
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

.orders-list {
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
    padding: 20px 0;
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
