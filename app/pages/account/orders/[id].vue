<script setup lang="ts">
import type { Order } from '~/types/customer'

definePageMeta({ middleware: ['auth'] })

const route = useRoute()
const auth = useAuthStore()
const orderId = computed(() => route.params.id as string)

async function handleLogout() {
  await auth.logout()
  await navigateTo('/account/login')
}

const { data: order, pending } = await useAsyncData(
  `order-${orderId.value}`,
  () => $fetch<Order>(`/api/auth/orders/${orderId.value}`, {
    timeout: 10000,
  }).catch(() => null),
)

if (!pending.value && !order.value) {
  throw createError({ statusCode: 404, statusMessage: 'Order not found' })
}

useSeo({
  title: order.value ? `Order #${order.value.id}` : 'Order Details',
  description: 'View your order details.',
})

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  processing: 'Processing',
  'on-hold': 'On Hold',
  completed: 'Completed',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
  failed: 'Failed',
}
</script>

<template>
  <main class="account-page">
    <div class="account-page__header">
      <div>
        <span class="account-page__label">Account</span>
        <h1 class="account-page__title">Order #{{ orderId }}</h1>
      </div>
      <button v-if="auth.isLoggedIn" class="account-page__signout link-underline" @click="handleLogout">
        Sign out
      </button>
    </div>

    <div class="account-page__content">
      <AccountSidebar />

      <div class="account-page__main">
        <template v-if="pending">
          <UiSkeletonText :lines="1" width="40%" />
          <UiSkeletonText :lines="6" />
        </template>

        <template v-else-if="order">
          <div class="order-detail__header">
            <span class="order-detail__status" :class="`order-detail__status--${order.status}`">
              {{ statusLabels[order.status] || order.status }}
            </span>
            <span class="order-detail__date">Placed on {{ formatDate(order.date_created) }}</span>
          </div>

          <!-- Line items -->
          <div class="order-detail__items">
            <div
              v-for="item in order.line_items"
              :key="item.id"
              class="order-item"
            >
              <div v-if="item.image" class="order-item__image-wrap">
                <img :src="item.image.src" :alt="item.name" class="order-item__image" loading="lazy">
              </div>
              <div class="order-item__info">
                <span class="order-item__name">{{ item.name }}</span>
                <span class="order-item__qty">Qty: {{ item.quantity }}</span>
              </div>
              <span class="order-item__total">{{ formatCurrency(parseFloat(item.total || '0')) }}</span>
            </div>
          </div>

          <!-- Summary -->
          <div class="order-detail__summary">
            <div class="order-detail__summary-row">
              <span>Subtotal</span>
              <span>{{ formatCurrency(parseFloat(order.total)) }}</span>
            </div>
            <div class="order-detail__summary-row order-detail__summary-row--total">
              <span>Total</span>
              <span>{{ formatCurrency(parseFloat(order.total)) }}</span>
            </div>
          </div>

          <!-- Shipping address -->
          <div v-if="order.shipping" class="order-detail__address">
            <h2 class="order-detail__section-title">Shipping Address</h2>
            <p class="order-detail__address-text">
              {{ order.shipping.first_name }} {{ order.shipping.last_name }}<br>
              {{ order.shipping.address_1 }}
              <template v-if="order.shipping.address_2"><br>{{ order.shipping.address_2 }}</template>
              <br>{{ order.shipping.city }}, {{ order.shipping.state }} {{ order.shipping.postcode }}
              <br>{{ order.shipping.country }}
            </p>
          </div>

          <NuxtLink to="/account/orders" class="order-detail__back">&larr; Back to orders</NuxtLink>
        </template>

        <div v-else class="account-page__empty">
          <p>Order not found.</p>
          <NuxtLink to="/account/orders" class="link-underline">Back to orders</NuxtLink>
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
}

.order-detail {
  &__header {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 24px;
  }

  &__status {
    font-size: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 4px 10px;
    background: var(--sand);
    font-weight: 600;

    &--completed { color: var(--accent); }
    &--processing { color: #B8860B; }
    &--cancelled, &--failed, &--refunded { color: #8B2E2E; }
  }

  &__date {
    font-size: 13px;
    color: var(--muted);
  }

  &__items {
    display: flex;
    flex-direction: column;
    border-top: 1px solid var(--line);
  }

  &__summary {
    margin-top: 24px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 300px;
    margin-left: auto;
    margin-bottom: 32px;
  }

  &__summary-row {
    display: flex;
    justify-content: space-between;
    font-size: 14px;
    color: var(--muted);

    &--total {
      font-weight: 600;
      color: var(--ink);
      padding-top: 8px;
      border-top: 1px solid var(--line);
    }
  }

  &__section-title {
    font-family: var(--font-display);
    font-size: 18px;
    font-weight: 500;
    margin: 0 0 12px;
  }

  &__address {
    margin-bottom: 32px;
    padding-bottom: 24px;
    border-bottom: 1px solid var(--line);
  }

  &__address-text {
    font-size: 14px;
    line-height: 1.7;
    color: var(--muted);
    margin: 0;
  }

  &__back {
    font-size: 13px;
    color: var(--accent);
    text-decoration: none;

    &:hover { text-decoration: underline; }
  }
}

.order-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid var(--line);

  &__image-wrap {
    width: 56px;
    height: 56px;
    flex-shrink: 0;
    background: var(--card);
    overflow: hidden;
  }

  &__image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &__info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__name {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: 14px;
  }

  &__qty {
    font-size: 12px;
    color: var(--muted);
  }

  &__total {
    font-weight: 600;
    font-size: 14px;
  }
}
</style>
