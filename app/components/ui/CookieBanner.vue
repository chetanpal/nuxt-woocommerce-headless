<script setup lang="ts">
const { hasConsented, acceptAll, acceptNecessaryOnly } = useCookieConsent()
</script>

<template>
  <Teleport to="body">
    <div v-if="!hasConsented" class="cookie-banner" role="dialog" aria-label="Cookie consent">
      <div class="cookie-banner__inner">
        <p class="cookie-banner__text">
          We use cookies to improve your experience and for analytics.
          Read our <NuxtLink to="/privacy" class="cookie-banner__link">privacy policy</NuxtLink>.
        </p>
        <div class="cookie-banner__actions">
          <button class="cookie-banner__btn cookie-banner__btn--secondary" @click="acceptNecessaryOnly">
            Necessary only
          </button>
          <button class="cookie-banner__btn cookie-banner__btn--primary" @click="acceptAll">
            Accept all
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped lang="scss">
.cookie-banner {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: var(--z-modal);
  background: var(--ink);
  color: var(--paper);
  padding: 20px var(--gutter);
  animation: mr-fade 0.3s ease both;

  &__inner {
    max-width: var(--max-width);
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    flex-wrap: wrap;
  }

  &__text {
    font-size: 13px;
    line-height: 1.6;
    margin: 0;
    flex: 1 1 300px;
  }

  &__link {
    text-decoration: underline;
    color: inherit;
  }

  &__actions {
    display: flex;
    gap: 10px;
    flex-shrink: 0;
  }

  &__btn {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    padding: 12px 22px;
    cursor: pointer;
    border: none;

    &--primary {
      background: var(--accent);
      color: var(--paper);
    }

    &--secondary {
      background: transparent;
      color: var(--paper);
      border: 1px solid rgba(255, 255, 255, 0.3);
    }
  }
}
</style>
