<script setup lang="ts">
const { public: { siteName } } = useRuntimeConfig()
useSeo({
  title: 'Reset Password',
  description: `Set your new ${siteName} account password.`,
})

const route = useRoute()
const key = computed(() => route.query.key as string || '')
const login = computed(() => route.query.login as string || '')

const password = ref('')
const confirmPassword = ref('')
const isLoading = ref(false)
const error = ref('')
const isSuccess = ref(false)

// Redirect if no reset key provided
if (!key.value || !login.value) {
  navigateTo('/account/forgot-password')
}

async function handleReset() {
  error.value = ''

  if (password.value.length < 8) {
    error.value = 'Password must be at least 8 characters.'
    return
  }

  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match.'
    return
  }

  isLoading.value = true
  try {
    await $fetch('/api/auth/reset-password', {
      method: 'POST',
      body: {
        key: key.value,
        login: login.value,
        password: password.value,
      },
    })
    isSuccess.value = true
  }
  catch (err: unknown) {
    const e = err as { data?: { message?: string }; statusMessage?: string }
    error.value = e.data?.message || e.statusMessage || 'Reset failed. The link may have expired.'
  }
  finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="reset-page">
    <div class="reset-page__card">
      <h1 class="reset-page__title">Set New Password</h1>

      <template v-if="isSuccess">
        <p class="reset-page__success">
          Your password has been reset successfully.
        </p>
        <NuxtLink to="/account/login" class="reset-page__submit">
          Sign in
        </NuxtLink>
      </template>

      <template v-else>
        <p class="reset-page__description">
          Enter your new password below.
        </p>

        <p v-if="error" class="reset-page__error">{{ error }}</p>

        <form class="reset-page__form" @submit.prevent="handleReset">
          <input
            v-model="password"
            type="password"
            placeholder="New password"
            class="reset-page__input"
            required
            minlength="8"
          >
          <input
            v-model="confirmPassword"
            type="password"
            placeholder="Confirm new password"
            class="reset-page__input"
            required
            minlength="8"
          >
          <button type="submit" class="reset-page__submit" :disabled="isLoading">
            {{ isLoading ? 'Resetting...' : 'Reset password' }}
          </button>
        </form>

        <NuxtLink to="/account/login" class="reset-page__back link-underline">
          Back to sign in
        </NuxtLink>
      </template>
    </div>
  </main>
</template>

<style scoped lang="scss">
.reset-page {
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
    display: block;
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
    text-align: center;
    text-decoration: none;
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
