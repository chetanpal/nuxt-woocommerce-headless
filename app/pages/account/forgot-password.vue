<script setup lang="ts">
const { public: { siteName } } = useRuntimeConfig()
useSeo({
  title: 'Reset Password',
  description: `Reset your ${siteName} account password.`,
})

const email = ref('')
const isSubmitted = ref(false)
const isLoading = ref(false)
const error = ref('')

async function handleReset() {
  isLoading.value = true
  error.value = ''
  try {
    await $fetch('/api/auth/forgot-password', {
      method: 'POST',
      body: { email: email.value },
    })
    isSubmitted.value = true
  }
  catch {
    error.value = 'Unable to send reset link. Please try again.'
  }
  finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="forgot-page">
    <div class="forgot-page__card">
      <h1 class="forgot-page__title">Reset Password</h1>

      <template v-if="isSubmitted">
        <p class="forgot-page__success">
          If an account exists with that email, you'll receive a reset link shortly.
        </p>
        <NuxtLink to="/account/login" class="forgot-page__back link-underline">
          Back to sign in
        </NuxtLink>
      </template>

      <template v-else>
        <p class="forgot-page__description">
          Enter your email and we'll send you a link to reset your password.
        </p>

        <p v-if="error" class="forgot-page__error">{{ error }}</p>

        <form class="forgot-page__form" @submit.prevent="handleReset">
          <input
            v-model="email"
            type="email"
            placeholder="Email address"
            class="forgot-page__input"
            required
          >
          <button type="submit" class="forgot-page__submit" :disabled="isLoading">
            {{ isLoading ? 'Sending...' : 'Send reset link' }}
          </button>
        </form>

        <NuxtLink to="/account/login" class="forgot-page__back link-underline">
          Back to sign in
        </NuxtLink>
      </template>
    </div>
  </main>
</template>

<style scoped lang="scss">
.forgot-page {
  display: flex;
  justify-content: center;
  padding: clamp(40px, 6vw, 80px) var(--gutter);

  &__card {
    width: 100%;
    max-width: 440px;
    text-align: center;
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(32px, 4vw, 48px);
    margin: 0 0 16px;
    letter-spacing: -0.01em;
  }

  &__description {
    font-size: 14px;
    color: var(--muted);
    margin: 0 0 28px;
    line-height: 1.6;
  }

  &__error {
    background: #8B2E2E;
    color: var(--paper);
    padding: 12px 16px;
    font-size: 13px;
    margin-bottom: 20px;
  }

  &__success {
    font-size: 14px;
    color: var(--accent);
    margin: 0 0 24px;
    line-height: 1.6;
  }

  &__form {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__input {
    width: 100%;
    padding: 15px 16px;
    border: 1px solid var(--line);
    background: var(--card);
    font-size: 14px;
    color: var(--ink);

    &::placeholder { color: var(--muted); }
  }

  &__submit {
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
    margin-top: 8px;

    &:disabled { opacity: 0.6; cursor: not-allowed; }
    &:hover:not(:disabled) { background: var(--ink); }
  }

  &__back {
    display: block;
    margin-top: 24px;
    font-size: 12px;
    color: var(--muted);
  }
}
</style>
