<script setup lang="ts">
const email = ref('')
const status = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
const errorMessage = ref('')

async function handleSubmit() {
  if (!email.value.trim()) return

  status.value = 'loading'
  errorMessage.value = ''

  try {
    await $fetch('/api/newsletter', {
      method: 'POST',
      body: { email: email.value.trim() },
      timeout: 10000,
    })
    status.value = 'success'
    email.value = ''
  }
  catch (e: unknown) {
    status.value = 'error'
    const err = e as { data?: { statusMessage?: string } }
    errorMessage.value = err?.data?.statusMessage || 'Something went wrong. Please try again.'
  }
}
</script>

<template>
  <section class="newsletter" aria-label="Newsletter sign-up">
    <div class="newsletter__inner">
      <p class="newsletter__label label-upper">Stay in the house</p>

      <h2 class="newsletter__heading heading-md">Join the house</h2>

      <p class="newsletter__body body-md">
        New arrivals, editorial letters, and exclusive access — delivered to your inbox. No noise, only the essentials.
      </p>

      <!-- Success state -->
      <div v-if="status === 'success'" class="newsletter__success" role="status">
        <p class="newsletter__success-text">
          You're in. Welcome to the house.
        </p>
      </div>

      <!-- Form -->
      <form
        v-else
        class="newsletter__form"
        novalidate
        @submit.prevent="handleSubmit"
      >
        <div class="newsletter__field-wrap">
          <label for="newsletter-email" class="newsletter__sr-label">
            Email address
          </label>
          <input
            id="newsletter-email"
            v-model="email"
            type="email"
            name="email"
            placeholder="Your email address"
            class="newsletter__input"
            autocomplete="email"
            required
            :disabled="status === 'loading'"
            aria-describedby="newsletter-error"
          >
          <button
            type="submit"
            class="newsletter__btn"
            :disabled="status === 'loading'"
            :aria-busy="status === 'loading'"
          >
            <span v-if="status === 'loading'" class="newsletter__loading" aria-hidden="true" />
            <span>{{ status === 'loading' ? 'Subscribing…' : 'Subscribe' }}</span>
          </button>
        </div>
        <p
          v-if="status === 'error'"
          id="newsletter-error"
          class="newsletter__error"
          role="alert"
        >
          {{ errorMessage }}
        </p>
      </form>

      <p class="newsletter__disclaimer body-sm">
        By subscribing you agree to our
        <NuxtLink to="/privacy" class="newsletter__disclaimer-link link-underline">Privacy Policy</NuxtLink>.
        Unsubscribe at any time.
      </p>
    </div>
  </section>
</template>

<style scoped lang="scss">
.newsletter {
  padding-block: clamp(60px, 8vw, 110px);
  background: var(--paper2);

  &__inner {
    max-width: var(--max-width);
    margin-inline: auto;
    padding-inline: var(--gutter);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 20px;
  }

  &__label {
    color: var(--accent);
    font-size: 10px;
    letter-spacing: 0.22em;
    margin: 0;
  }

  &__heading {
    margin: 0;
    color: var(--ink);
  }

  &__body {
    color: #565349;
    max-width: 46ch;
    margin: 0;
  }

  // Form
  &__form {
    width: 100%;
    max-width: 460px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 8px;
  }

  &__field-wrap {
    display: flex;
    gap: 0;
    width: 100%;
    border: 1px solid var(--line);
    background: var(--paper);
    transition: border-color var(--duration-fast) ease;

    &:focus-within {
      border-color: var(--ink);
    }
  }

  &__sr-label {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  &__input {
    flex: 1 1 0;
    min-width: 0;
    border: none;
    background: transparent;
    padding: 15px 18px;
    font-family: var(--font-body);
    font-size: 14px;
    color: var(--ink);
    outline: none;

    &::placeholder {
      color: var(--muted);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  &__btn {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 15px 24px;
    background: var(--accent);
    color: var(--paper);
    border: none;
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    cursor: pointer;
    white-space: nowrap;
    transition: background var(--duration-fast) var(--ease-out);

    &:hover:not(:disabled) {
      background: var(--accent2);
    }

    &:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
  }

  &__loading {
    display: inline-block;
    width: 12px;
    height: 12px;
    border: 1.5px solid rgba(242, 239, 230, 0.4);
    border-top-color: var(--paper);
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  &__error {
    font-size: 13px;
    color: #c0392b;
    margin: 0;
    text-align: left;
  }

  // Success
  &__success {
    max-width: 460px;
    padding: 22px 28px;
    border: 1px solid var(--accent);
    background: rgba(31, 77, 59, 0.06);
    margin-top: 8px;
  }

  &__success-text {
    font-family: var(--font-display);
    font-size: 20px;
    font-weight: 500;
    color: var(--accent);
    margin: 0;
  }

  &__disclaimer {
    color: #565349;
    font-size: 12px;
    margin: 0;
  }

  &__disclaimer-link {
    color: inherit;
    text-decoration: none;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
