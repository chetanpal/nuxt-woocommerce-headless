<script setup lang="ts">
import { headerNav } from '~/config/site'

const ui = useUiStore()
const cart = useCartStore()
const isMobile = useMediaQuery('(max-width: 759px)')

const navLinks = headerNav
</script>

<template>
  <header class="site-header">
    <div class="site-header__inner">
      <!-- Left: nav -->
      <nav class="site-header__nav">
        <!-- Mobile hamburger -->
        <button
          v-if="isMobile"
          class="site-header__hamburger"
          aria-label="Open menu"
          @click="ui.toggleMobileMenu()"
        >
          <span /><span /><span />
        </button>

        <!-- Desktop nav links -->
        <div v-else class="site-header__links">
          <NuxtLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="site-header__link link-underline"
          >
            {{ link.label }}
          </NuxtLink>
        </div>
      </nav>

      <!-- Center: logo -->
      <NuxtLink to="/" class="site-header__logo">
        MAISON RUE
      </NuxtLink>

      <!-- Right: actions -->
      <div class="site-header__actions">
        <NuxtLink to="/search" class="site-header__action link-underline">
          <span class="site-header__search-icon">&#x2315;</span>
          <span v-if="!isMobile">Search</span>
        </NuxtLink>
        <NuxtLink to="/account" class="site-header__action link-underline">
          Account
        </NuxtLink>
        <button class="site-header__action site-header__bag" @click="ui.openCartDrawer()">
          Bag
          <span class="site-header__count">{{ cart.itemCount }}</span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped lang="scss">
.site-header {
  position: sticky;
  top: 0;
  z-index: var(--z-header);
  background: rgba(242, 239, 230, 0.86);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--line);

  &__inner {
    max-width: var(--max-width);
    margin: 0 auto;
    padding: 0 var(--gutter);
    height: var(--header-height);
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
  }

  // Left nav
  &__nav {
    display: flex;
    align-items: center;
    gap: 30px;
  }

  &__hamburger {
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px;
    display: flex;
    flex-direction: column;
    gap: 4px;

    span {
      width: 22px;
      height: 1.5px;
      background: var(--ink);
      display: block;
    }
  }

  &__links {
    display: flex;
    gap: 28px;
  }

  &__link {
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--ink);
  }

  // Center logo
  &__logo {
    text-align: center;
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(20px, 2.6vw, 28px);
    letter-spacing: 0.12em;
    white-space: nowrap;
    color: var(--ink);
  }

  // Right actions
  &__actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: clamp(14px, 2vw, 24px);
  }

  &__action {
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink);
    background: none;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 7px;
  }

  &__search-icon {
    font-size: 16px;
  }

  &__bag {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  &__count {
    background: var(--accent);
    color: var(--paper);
    min-width: 20px;
    height: 20px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    padding: 0 5px;
  }
}
</style>
