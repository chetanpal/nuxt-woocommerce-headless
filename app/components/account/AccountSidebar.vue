<script setup lang="ts">
const route = useRoute()

const tabs = [
  { label: 'Overview', to: '/account' },
  { label: 'Orders', to: '/account/orders' },
  { label: 'Addresses', to: '/account/addresses' },
  { label: 'Wishlist', to: '/account/wishlist' },
]

function isActive(to: string) {
  if (to === '/account') return route.path === '/account'
  return route.path.startsWith(to)
}
</script>

<template>
  <nav class="account-sidebar">
    <NuxtLink
      v-for="tab in tabs"
      :key="tab.to"
      :to="tab.to"
      class="account-sidebar__tab"
      :class="{ 'account-sidebar__tab--active': isActive(tab.to) }"
    >
      {{ tab.label }}
    </NuxtLink>
  </nav>
</template>

<style scoped lang="scss">
.account-sidebar {
  flex: 1 1 200px;
  max-width: 240px;
  display: flex;
  flex-direction: column;

  &__tab {
    text-align: left;
    font-size: 14px;
    font-weight: 600;
    padding: 14px 16px;
    border: none;
    border-left: 2px solid transparent;
    background: transparent;
    color: var(--muted);
    cursor: pointer;
    text-decoration: none;

    &--active {
      color: var(--ink);
      border-left-color: var(--accent);
      background: var(--paper2);
    }

    &:hover:not(&--active) {
      color: var(--ink);
    }
  }

  @media (max-width: 760px) {
    max-width: none;
    flex-direction: row;
    overflow-x: auto;
    gap: 0;
    border-bottom: 1px solid var(--line);
    margin-bottom: 24px;

    &__tab {
      border-left: none;
      border-bottom: 2px solid transparent;
      white-space: nowrap;
      padding: 12px 16px;

      &--active {
        border-bottom-color: var(--accent);
        background: transparent;
      }
    }
  }
}
</style>
