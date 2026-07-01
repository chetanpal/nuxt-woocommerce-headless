<script setup lang="ts">
import { footerColumns as columns } from '~/config/site'

const footerColumns = columns
const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <!-- Logo -->
      <div class="site-footer__logo-row">
        <NuxtLink to="/" class="site-footer__logo">MAISON RUE</NuxtLink>
      </div>

      <!-- Link columns -->
      <div class="site-footer__columns">
        <div v-for="col in footerColumns" :key="col.title" class="site-footer__col">
          <div class="site-footer__col-title">{{ col.title }}</div>
          <div class="site-footer__col-links">
            <NuxtLink
              v-for="link in col.links"
              :key="link.label"
              :to="link.to"
              class="site-footer__col-link link-underline"
            >
              {{ link.label }}
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Bottom bar -->
      <div class="site-footer__bottom">
        <span>&copy; {{ currentYear }} {{ useRuntimeConfig().public.siteName }}</span>
        <span>
          <NuxtLink to="/privacy" class="site-footer__legal">Privacy</NuxtLink>
          &middot;
          <NuxtLink to="/terms" class="site-footer__legal">Terms</NuxtLink>
          &middot;
          <button class="site-footer__legal site-footer__cookie-btn" @click="useCookieConsent().revokeConsent()">
            Cookies
          </button>
        </span>
      </div>
    </div>
  </footer>
</template>

<style scoped lang="scss">
.site-footer {
  background: var(--paper);
  border-top: 1px solid var(--line);
  padding: clamp(44px, 6vw, 80px) var(--gutter) 30px;

  &__inner {
    max-width: var(--max-width);
    margin: 0 auto;
  }

  &__logo-row {
    margin-bottom: 38px;
  }

  &__logo {
    font-family: var(--font-display);
    font-weight: 500;
    font-size: clamp(32px, 6vw, 68px);
    letter-spacing: 0.02em;
    color: var(--ink);
  }

  &__columns {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 38px;
    margin-bottom: 42px;
  }

  &__col-title {
    font-size: 11px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--muted);
    margin-bottom: 16px;
  }

  &__col-links {
    display: flex;
    flex-direction: column;
    gap: 11px;
    font-size: 14px;
  }

  &__col-link {
    width: fit-content;
    color: var(--ink);
  }

  &__bottom {
    padding-top: 24px;
    border-top: 1px solid var(--line);
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    font-size: 11px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
  }

  &__legal {
    color: var(--muted);
  }

  &__cookie-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-family: var(--font-body);
    font-size: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
    color: inherit;
    padding: 0;
  }
}
</style>
