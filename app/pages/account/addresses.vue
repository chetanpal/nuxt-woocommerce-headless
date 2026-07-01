<script setup lang="ts">
definePageMeta({ middleware: ['auth'] })

useSeo({
  title: 'Addresses',
  description: 'Manage your saved addresses.',
})

const auth = useAuthStore()

async function handleLogout() {
  await auth.logout()
  await navigateTo('/account/login')
}
</script>

<template>
  <main class="account-page">
    <div class="account-page__header">
      <div>
        <span class="account-page__label">Account</span>
        <h1 class="account-page__title">Addresses</h1>
      </div>
      <button v-if="auth.isLoggedIn" class="account-page__signout link-underline" @click="handleLogout">
        Sign out
      </button>
    </div>

    <div class="account-page__content">
      <AccountSidebar />

      <div class="account-page__main">
        <div class="addresses-grid">
          <div class="addresses-grid__card">
            <h2 class="addresses-grid__card-title">Shipping Address</h2>
            <template v-if="auth.customer?.shipping?.address_1">
              <p class="addresses-grid__line">
                {{ auth.customer.shipping.first_name }} {{ auth.customer.shipping.last_name }}
              </p>
              <p class="addresses-grid__line">{{ auth.customer.shipping.address_1 }}</p>
              <p v-if="auth.customer.shipping.address_2" class="addresses-grid__line">
                {{ auth.customer.shipping.address_2 }}
              </p>
              <p class="addresses-grid__line">
                {{ auth.customer.shipping.city }}, {{ auth.customer.shipping.state }} {{ auth.customer.shipping.postcode }}
              </p>
              <p class="addresses-grid__line">{{ auth.customer.shipping.country }}</p>
            </template>
            <p v-else class="addresses-grid__empty">No shipping address saved.</p>
          </div>

          <div class="addresses-grid__card">
            <h2 class="addresses-grid__card-title">Billing Address</h2>
            <template v-if="auth.customer?.billing?.address_1">
              <p class="addresses-grid__line">
                {{ auth.customer.billing.first_name }} {{ auth.customer.billing.last_name }}
              </p>
              <p class="addresses-grid__line">{{ auth.customer.billing.address_1 }}</p>
              <p v-if="auth.customer.billing.address_2" class="addresses-grid__line">
                {{ auth.customer.billing.address_2 }}
              </p>
              <p class="addresses-grid__line">
                {{ auth.customer.billing.city }}, {{ auth.customer.billing.state }} {{ auth.customer.billing.postcode }}
              </p>
              <p class="addresses-grid__line">{{ auth.customer.billing.country }}</p>
            </template>
            <p v-else class="addresses-grid__empty">No billing address saved.</p>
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
}

.addresses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 24px;

  &__card {
    border: 1px solid var(--line);
    padding: 24px;
  }

  &__card-title {
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    margin: 0 0 16px;
    color: var(--muted);
  }

  &__line {
    font-size: 14px;
    margin: 0 0 4px;
    line-height: 1.6;
  }

  &__empty {
    font-size: 14px;
    color: var(--muted);
  }
}
</style>
