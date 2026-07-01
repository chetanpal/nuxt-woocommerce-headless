<script setup lang="ts">
const { public: { siteName } } = useRuntimeConfig()
useSeo({
  title: 'Sign In',
  description: `Sign in to your ${siteName} account.`,
})

const auth = useAuthStore()
const isRegister = ref(false)

const email = ref('')
const password = ref('')
const firstName = ref('')
const lastName = ref('')

const route = useRoute()

async function handleSubmit() {
  try {
    if (isRegister.value) {
      await auth.register({ email: email.value, password: password.value, first_name: firstName.value, last_name: lastName.value })
    }
    else {
      await auth.login({ email: email.value, password: password.value })
    }
    const redirect = route.query.redirect as string || '/account'
    await navigateTo(redirect)
  }
  catch {
    // Error is handled by the store
  }
}
</script>

<template>
  <main class="login-page">
    <div class="login-page__card">
      <h1 class="login-page__title">
        {{ isRegister ? 'Create Account' : 'Sign In' }}
      </h1>

      <p v-if="auth.error" class="login-page__error">{{ auth.error }}</p>

      <form class="login-page__form" @submit.prevent="handleSubmit">
        <template v-if="isRegister">
          <div class="login-page__row">
            <input v-model="firstName" placeholder="First name" class="login-page__input" required>
            <input v-model="lastName" placeholder="Last name" class="login-page__input" required>
          </div>
        </template>

        <input v-model="email" type="email" placeholder="Email address" class="login-page__input" required>
        <input v-model="password" type="password" placeholder="Password" class="login-page__input" required minlength="8">

        <button type="submit" class="login-page__submit" :disabled="auth.isLoading">
          {{ auth.isLoading ? 'Please wait...' : (isRegister ? 'Create account' : 'Sign in') }}
        </button>
      </form>

      <div class="login-page__switch">
        <template v-if="isRegister">
          Already have an account?
          <button class="login-page__switch-btn" @click="isRegister = false">Sign in</button>
        </template>
        <template v-else>
          Don't have an account?
          <button class="login-page__switch-btn" @click="isRegister = true">Create one</button>
        </template>
      </div>

      <NuxtLink v-if="!isRegister" to="/account/forgot-password" class="login-page__forgot link-underline">
        Forgot password?
      </NuxtLink>
    </div>
  </main>
</template>

<style scoped lang="scss">
.login-page {
  display: flex;
  justify-content: center;
  padding: clamp(40px, 6vw, 80px) var(--gutter);

  &__card {
    width: 100%;
    max-width: 440px;
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(32px, 4vw, 48px);
    margin: 0 0 30px;
    letter-spacing: -0.01em;
    text-align: center;
  }

  &__error {
    background: #8B2E2E;
    color: var(--paper);
    padding: 12px 16px;
    font-size: 13px;
    margin-bottom: 20px;
  }

  &__form {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__row {
    display: grid;
    grid-template-columns: 1fr 1fr;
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

  &__switch {
    text-align: center;
    margin-top: 24px;
    font-size: 13px;
    color: var(--muted);
  }

  &__switch-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-family: var(--font-body);
    font-size: inherit;
    color: var(--accent);
    font-weight: 600;
    text-decoration: underline;
  }

  &__forgot {
    display: block;
    text-align: center;
    margin-top: 16px;
    font-size: 12px;
    color: var(--muted);
  }
}
</style>
