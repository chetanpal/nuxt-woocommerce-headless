<script setup lang="ts">
defineProps<{
  orderNumber: string | number
  email: string
}>()
</script>

<template>
  <div class="confirmation">
    <div class="confirmation__icon">&#10003;</div>
    <h1 class="confirmation__title">Thank you for your order</h1>
    <p class="confirmation__order-number">Order #{{ orderNumber }}</p>
    <p class="confirmation__message">
      We've sent a confirmation email to <strong>{{ email }}</strong>.
      You'll receive shipping updates once your order is dispatched.
    </p>
    <div class="confirmation__actions">
      <NuxtLink to="/shop" class="confirmation__btn confirmation__btn--primary">
        Continue shopping
      </NuxtLink>
      <NuxtLink to="/account/orders" class="confirmation__btn confirmation__btn--secondary">
        View orders
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped lang="scss">
.confirmation {
  text-align: center;
  padding: clamp(40px, 8vw, 100px) 0;
  max-width: 520px;
  margin: 0 auto;

  &__icon {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: var(--accent);
    color: var(--paper);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    margin: 0 auto 24px;
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(28px, 4vw, 44px);
    margin: 0 0 12px;
    letter-spacing: -0.01em;
  }

  &__order-number {
    font-family: var(--font-body);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--accent);
    margin: 0 0 20px;
  }

  &__message {
    font-family: var(--font-body);
    font-size: 15px;
    line-height: 1.6;
    color: var(--muted);
    margin: 0 0 32px;
  }

  &__actions {
    display: flex;
    gap: 12px;
    justify-content: center;
    flex-wrap: wrap;
  }

  &__btn {
    padding: 16px 28px;
    font-family: var(--font-body);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    text-decoration: none;
    transition: opacity 0.2s ease;

    &:hover { opacity: 0.88; }

    &--primary {
      background: var(--accent);
      color: var(--paper);
    }

    &--secondary {
      background: transparent;
      border: 1px solid var(--line);
      color: var(--ink);

      &:hover { border-color: var(--ink); }
    }
  }
}
</style>
