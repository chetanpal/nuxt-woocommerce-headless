<script setup lang="ts">
definePageMeta({ middleware: ['checkout-guard'] })

const { public: { siteName } } = useRuntimeConfig()
useSeo({
  title: 'Checkout',
  description: `Complete your order at ${siteName}.`,
})

const cart = useCartStore()
const toast = useToast()

onMounted(() => {
  if (!cart.hasFetched) cart.fetchCart()
})

// ── Form (data-driven via useCheckoutForm) ────────────────────
const auth = useAuthStore()

const {
  form,
  errors,
  touched,
  sections,
  loadCountries,
  onBlur,
  onInput,
  validateAll,
  toBillingAddress,
  toShippingAddress,
  prefillFromCustomer,
} = useCheckoutForm()

// Load WC countries on mount
onMounted(() => {
  loadCountries()
})

// Watch for auth to be ready, then prefill checkout form with saved customer data
watch(
  () => auth.customer,
  (customer) => {
    if (customer) {
      prefillFromCustomer(customer)
    }
  },
  { immediate: true },
)

// ── Shipping rate recalculation ─────────────────────────────
// When the customer changes country/state/postcode, update WC cart
// so it recalculates shipping rates for the new address
let addressUpdateTimer: ReturnType<typeof setTimeout> | null = null

watch(
  () => [form.country, form.state, form.postcode],
  () => {
    // Debounce to avoid spamming API on every keystroke
    if (addressUpdateTimer) clearTimeout(addressUpdateTimer)
    addressUpdateTimer = setTimeout(() => {
      if (form.country) {
        cart.updateCustomerAddress({
          country: form.country,
          state: form.state || undefined,
          postcode: form.postcode || undefined,
          city: form.city || undefined,
        })
      }
    }, 600)
  },
)

async function handleSelectShipping(rateId: string) {
  await cart.selectShippingRate(rateId)
}

// ── Payment methods ───────────────────────────────────────────
interface PaymentMethod {
  id: string
  title: string
  description: string
  order: number
}

const { data: paymentMethods } = await useAsyncData('payment-methods', () =>
  $fetch<PaymentMethod[]>('/api/payment-methods', { timeout: 10000 })
    .catch(() => []),
  { default: () => [] },
)

const selectedPayment = ref('')

watch(paymentMethods, (methods) => {
  if (methods?.length && !selectedPayment.value) {
    selectedPayment.value = methods[0].id
  }
}, { immediate: true })

// ── Order submission ──────────────────────────────────────────
const isSubmitting = ref(false)
const orderPlaced = ref(false)
const orderNumber = ref<string | number>('')

async function placeOrder() {
  if (!validateAll()) {
    toast.error('Please fill in all required fields correctly.')
    const firstErrorField = document.querySelector('.checkout-field--error input, .checkout-field--error select')
    firstErrorField?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }

  if (!selectedPayment.value) {
    toast.error('Please select a payment method.')
    return
  }

  isSubmitting.value = true

  try {
    const result = await $fetch<{
      success: boolean
      orderId: number | string
      orderNumber: number | string
      redirect?: string | null
    }>('/api/checkout', {
      method: 'POST',
      body: {
        billing_address: toBillingAddress(),
        shipping_address: toShippingAddress(),
        payment_method: selectedPayment.value,
        payment_data: [],
      },
    })

    if (result.success) {
      orderPlaced.value = true
      orderNumber.value = result.orderNumber || result.orderId
      toast.success('Order confirmed — thank you!')
      cart.items = []
      cart.totals = { ...cart.totals, subtotal: 0, shipping: 0, discount: 0, tax: 0, total: 0 }
      cart.coupons = []
    }
  }
  catch (err: unknown) {
    const error = err as { data?: { message?: string }; statusMessage?: string; message?: string }
    const msg = error.data?.message || error.statusMessage || error.message || 'Checkout failed. Please try again.'
    toast.error(msg)
  }
  finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="checkout-page">
    <!-- Order Confirmation -->
    <CheckoutConfirmation
      v-if="orderPlaced"
      :order-number="orderNumber"
      :email="form.email"
    />

    <!-- Checkout Form -->
    <template v-else>
      <div class="checkout-page__header">
        <h1 class="checkout-page__title">Checkout</h1>
        <NuxtLink to="/cart" class="checkout-page__back link-underline">
          &larr; Back to bag
        </NuxtLink>
      </div>

      <div class="checkout-page__content">
        <!-- Form side -->
        <div class="checkout-page__form">
          <!-- Dynamic sections from config -->
          <section
            v-for="section in sections"
            :key="section.id"
            class="checkout-section"
          >
            <h2 class="checkout-section__heading">{{ section.number }} · {{ section.title }}</h2>

            <div :class="section.grid ? 'checkout-grid' : 'checkout-stack'">
              <CheckoutField
                v-for="field in section.fields"
                :key="field.name"
                :field="field"
                :model-value="form[field.name]"
                :error="errors[field.name]"
                :touched="touched[field.name]"
                @update:model-value="onInput(field.name, $event)"
                @blur="onBlur"
              />
            </div>
          </section>

          <!-- Shipping options (from WooCommerce) -->
          <CheckoutShippingOptions
            :rates="cart.shippingRates"
            @select="handleSelectShipping"
          />

          <!-- Payment (not data-driven — has unique UI) -->
          <CheckoutPaymentMethods
            :methods="paymentMethods || []"
            :model-value="selectedPayment"
            @update:model-value="selectedPayment = $event"
          />

          <!-- Mobile: Place Order button -->
          <button
            type="button"
            class="checkout-page__submit-mobile"
            :disabled="isSubmitting"
            @click="placeOrder"
          >
            <template v-if="isSubmitting">Processing...</template>
            <template v-else>Place order · {{ formatCurrency(cart.totals.total) }}</template>
          </button>
        </div>

        <!-- Summary sidebar -->
        <div class="checkout-page__sidebar">
          <CheckoutOrderSummary
            :items="cart.items"
            :subtotal="cart.totals.subtotal"
            :shipping="cart.totals.shipping"
            :shipping-label="cart.shippingMethodName"
            :discount="cart.totals.discount"
            :tax="cart.totals.tax"
            :total="cart.totals.total"
            :is-submitting="isSubmitting"
            @place-order="placeOrder"
          />
        </div>
      </div>
    </template>
  </main>
</template>

<style scoped lang="scss">
.checkout-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: clamp(28px, 4vw, 56px) var(--gutter) clamp(48px, 6vw, 88px);

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 38px;
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(34px, 5vw, 60px);
    margin: 0;
    letter-spacing: -0.01em;
  }

  &__back {
    font-size: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--muted);
  }

  &__content {
    display: flex;
    flex-wrap: wrap;
    gap: clamp(28px, 4vw, 56px);
    align-items: flex-start;
  }

  &__form {
    flex: 1 1 460px;
    display: flex;
    flex-direction: column;
    gap: 38px;
  }

  &__sidebar {
    flex: 0 0 340px;
    position: sticky;
    top: 92px;
    align-self: start;

    @media (max-width: 860px) {
      flex: 1 1 100%;
      position: static;
      order: -1;
    }
  }

  &__submit-mobile {
    display: none;
    width: 100%;
    padding: 18px 24px;
    background: var(--accent);
    color: var(--paper);
    font-family: var(--font-body);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    border: none;
    cursor: pointer;
    transition: opacity 0.2s ease;

    &:hover:not(:disabled) { opacity: 0.88; }
    &:disabled { opacity: 0.5; cursor: not-allowed; }

    @media (max-width: 860px) {
      display: block;
    }
  }
}

// Section headings
.checkout-section {
  display: flex;
  flex-direction: column;
  gap: 20px;

  &__heading {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--muted);
    margin: 0;
  }
}

// Layout helpers for field groups
.checkout-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  @media (max-width: 540px) {
    grid-template-columns: 1fr;
  }
}

.checkout-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
