<script setup lang="ts">
const ui = useUiStore()
const cart = useCartStore()
const drawerRef = ref<HTMLElement | null>(null)

// Manual focus trap: Tab/Shift+Tab cycle within the drawer, Escape closes it
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    ui.closeCartDrawer()
    return
  }
  if (e.key !== 'Tab' || !drawerRef.value) return

  const focusable = drawerRef.value.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
  )
  if (!focusable.length) return

  const first = focusable[0]
  const last = focusable[focusable.length - 1]

  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  }
  else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}

watch(() => ui.isCartDrawerOpen, (open) => {
  if (open) {
    nextTick(() => {
      drawerRef.value?.focus()
      document.addEventListener('keydown', onKeydown)
    })
  }
  else {
    document.removeEventListener('keydown', onKeydown)
  }
})

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown)
})

function closeAndShop() {
  ui.closeCartDrawer()
  navigateTo('/shop')
}

function goCheckout() {
  ui.closeCartDrawer()
  navigateTo('/checkout')
}

function goCart() {
  ui.closeCartDrawer()
  navigateTo('/cart')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer">
      <div
        v-if="ui.isCartDrawerOpen"
        class="cart-drawer-overlay"
      >
        <div class="cart-drawer-backdrop" @click="ui.closeCartDrawer()" />
        <aside
          ref="drawerRef"
          tabindex="-1"
          class="cart-drawer animate-fade"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
        >
          <!-- Header -->
          <div class="cart-drawer__header">
            <span class="cart-drawer__title">Your Bag ({{ cart.itemCount }})</span>
            <button
              class="cart-drawer__close"
              aria-label="Close"
              @click="ui.closeCartDrawer()"
            >
              &times;
            </button>
          </div>

          <!-- Free shipping progress -->
          <div
            v-if="cart.hasFreeShippingThreshold && cart.freeShippingRemaining"
            class="cart-drawer__shipping-hint"
          >
            Add {{ formatCurrency(cart.freeShippingRemaining) }} more for complimentary shipping
          </div>

          <!-- Empty state -->
          <div v-if="cart.isEmpty" class="cart-drawer__empty">
            <span class="cart-drawer__empty-text">Your bag is empty</span>
            <button class="cart-drawer__empty-btn" @click="closeAndShop">
              Start shopping
            </button>
          </div>

          <!-- Cart items -->
          <div v-else class="cart-drawer__items">
            <div
              v-for="item in cart.items"
              :key="item.key"
              class="cart-drawer__item"
            >
              <img
                :src="item.image?.thumbnail || item.image?.src || ''"
                :alt="item.name"
                class="cart-drawer__item-img"
                loading="lazy"
              >
              <div class="cart-drawer__item-info">
                <div class="cart-drawer__item-top">
                  <span class="cart-drawer__item-name">{{ item.name }}</span>
                  <button
                    class="cart-drawer__item-remove"
                    aria-label="Remove item"
                    @click="cart.removeItem(item.key)"
                  >
                    &times;
                  </button>
                </div>
                <span v-if="item.color || item.size" class="cart-drawer__item-meta">
                  <template v-if="item.color">{{ item.color }}</template>
                  <template v-if="item.color && item.size"> &middot; </template>
                  <template v-if="item.size">{{ item.size }}</template>
                </span>
                <div class="cart-drawer__item-bottom">
                  <div class="cart-drawer__qty">
                    <button @click="cart.updateItemQuantity(item.key, item.quantity - 1)">−</button>
                    <span>{{ item.quantity }}</span>
                    <button @click="cart.updateItemQuantity(item.key, item.quantity + 1)">+</button>
                  </div>
                  <span class="cart-drawer__item-total">
                    {{ formatCurrency(item.line_total) }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div v-if="!cart.isEmpty" class="cart-drawer__footer">
            <div class="cart-drawer__summary-line">
              <span>Subtotal</span>
              <span class="cart-drawer__summary-value">{{ formatCurrency(cart.totals.subtotal) }}</span>
            </div>
            <div class="cart-drawer__summary-line">
              <span>{{ cart.shippingMethodName || 'Shipping' }}</span>
              <span class="cart-drawer__summary-value">
                {{ cart.totals.shipping === 0 ? 'Free' : formatCurrency(cart.totals.shipping) }}
              </span>
            </div>
            <button class="cart-drawer__checkout-btn" @click="goCheckout">
              Checkout &middot; {{ formatCurrency(cart.totals.total) }}
            </button>
            <button class="cart-drawer__view-btn" @click="goCart">
              View bag
            </button>
          </div>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.cart-drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: var(--z-cart-drawer);
}

.cart-drawer-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(26, 26, 21, 0.42);
}

.cart-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: var(--cart-drawer-width);
  background: var(--paper);
  display: flex;
  flex-direction: column;

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 22px 24px;
    border-bottom: 1px solid var(--line);
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: 19px;
  }

  &__close {
    background: none;
    border: none;
    font-size: 22px;
    cursor: pointer;
    color: var(--ink);
  }

  &__shipping-hint {
    padding: 13px 24px;
    background: var(--paper2);
    font-size: 11px;
    letter-spacing: 0.04em;
    color: var(--ink);
  }

  &__empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 18px;
    padding: 40px;
  }

  &__empty-text {
    font-size: 12px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--muted);
  }

  &__empty-btn {
    background: var(--accent);
    color: var(--paper);
    border: none;
    padding: 14px 28px;
    font-family: var(--font-body);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    cursor: pointer;
  }

  &__items {
    flex: 1;
    overflow-y: auto;
    padding: 8px 24px;
  }

  &__item {
    display: flex;
    gap: 14px;
    padding: 18px 0;
    border-bottom: 1px solid var(--line);
  }

  &__item-img {
    width: 78px;
    height: 104px;
    flex-shrink: 0;
    object-fit: cover;
    background: #E0D8C7;
  }

  &__item-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  &__item-top {
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }

  &__item-name {
    font-size: 14px;
    font-weight: 600;
  }

  &__item-remove {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--muted);
    font-size: 14px;
  }

  &__item-meta {
    font-size: 11px;
    color: var(--muted);
    letter-spacing: 0.04em;
  }

  &__item-bottom {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: auto;
  }

  &__qty {
    display: flex;
    align-items: center;
    border: 1px solid var(--line);

    button {
      width: 30px;
      height: 30px;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 15px;
    }

    span {
      width: 30px;
      text-align: center;
      font-size: 13px;
    }
  }

  &__item-total {
    font-size: 14px;
    font-weight: 600;
  }

  // Footer
  &__footer {
    padding: 22px 24px;
    border-top: 1px solid var(--line);
  }

  &__summary-line {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
    font-size: 14px;
    color: var(--muted);
  }

  &__summary-value {
    font-weight: 600;
    color: var(--ink);
  }

  &__checkout-btn {
    width: 100%;
    background: var(--accent);
    color: var(--paper);
    border: none;
    padding: 16px;
    font-family: var(--font-body);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    cursor: pointer;
    margin-top: 16px;
    margin-bottom: 10px;
    transition: background var(--duration-fast) ease;

    &:hover { background: var(--ink); }
  }

  &__view-btn {
    width: 100%;
    background: none;
    color: var(--ink);
    border: 1px solid var(--ink);
    padding: 14px;
    font-family: var(--font-body);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    cursor: pointer;
  }
}

.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.25s ease;
}
.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}
</style>
