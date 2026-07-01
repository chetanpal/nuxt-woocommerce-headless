<script setup lang="ts">
defineProps<{
  error: {
    statusCode: number
    statusMessage: string
    message?: string
  }
}>()

function handleClear() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <main class="error-page">
    <div class="error-page__content">
      <span class="error-page__code">{{ error.statusCode }}</span>
      <h1 class="error-page__title">
        {{ error.statusCode === 404 ? 'Page not found' : 'Something went wrong' }}
      </h1>
      <p class="error-page__message">
        {{ error.statusCode === 404
          ? 'The page you\'re looking for doesn\'t exist or has been moved.'
          : 'We\'re working on fixing this. Please try again later.'
        }}
      </p>
      <button class="error-page__btn" @click="handleClear">
        Back to home
      </button>
    </div>
  </main>
</template>

<style scoped lang="scss">
.error-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  padding: 40px 24px;

  &__content {
    text-align: center;
    max-width: 460px;
  }

  &__code {
    font-family: var(--font-display, 'Bodoni Moda', serif);
    font-size: clamp(60px, 12vw, 120px);
    font-weight: 500;
    color: var(--sand, #E8E4DA);
    display: block;
    line-height: 1;
    margin-bottom: 12px;
  }

  &__title {
    font-family: var(--font-display, 'Bodoni Moda', serif);
    font-weight: 500;
    font-size: clamp(24px, 4vw, 38px);
    margin: 0 0 16px;
    letter-spacing: -0.01em;
  }

  &__message {
    font-size: 14px;
    color: var(--muted, #8C8C82);
    line-height: 1.6;
    margin: 0 0 32px;
  }

  &__btn {
    background: var(--accent, #1F4D3B);
    color: var(--paper, #F2EFE6);
    border: none;
    padding: 16px 34px;
    font-family: var(--font-body, 'Schibsted Grotesk', sans-serif);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    cursor: pointer;

    &:hover { background: var(--ink, #1A1A15); }
  }
}
</style>
