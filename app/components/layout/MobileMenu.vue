<script setup lang="ts">
const ui = useUiStore()

const menuLinks = [
  { label: 'Shop', to: '/shop' },
  { label: 'New In', to: '/shop?new=true' },
  { label: 'Editorial', to: '/blog' },
  { label: 'Account', to: '/account' },
  { label: 'Search', to: '/search' },
]

function navigate(to: string) {
  ui.closeMobileMenu()
  navigateTo(to)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="menu">
      <div
        v-if="ui.isMobileMenuOpen"
        class="mobile-menu-overlay"
        @click.self="ui.closeMobileMenu()"
      >
        <nav class="mobile-menu animate-fade" aria-label="Mobile navigation">
          <div class="mobile-menu__logo">MAISON RUE</div>
          <button
            v-for="link in menuLinks"
            :key="link.to"
            class="mobile-menu__link"
            @click="navigate(link.to)"
          >
            {{ link.label }}
          </button>
        </nav>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.mobile-menu-overlay {
  position: fixed;
  inset: 0;
  z-index: var(--z-mobile-menu);
  background: rgba(26, 26, 21, 0.4);
}

.mobile-menu {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  width: var(--mobile-menu-width);
  background: var(--paper);
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 2px;

  &__logo {
    font-family: var(--font-display);
    font-weight: 600;
    letter-spacing: 0.1em;
    font-size: 22px;
    margin-bottom: 22px;
  }

  &__link {
    cursor: pointer;
    padding: 15px 0;
    border-bottom: 1px solid var(--line);
    font-family: var(--font-display);
    font-size: 24px;
    background: none;
    border-top: none;
    border-left: none;
    border-right: none;
    text-align: left;
    color: var(--ink);

    &:last-child {
      border-bottom: none;
    }
  }
}

.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.25s ease;
}
.menu-enter-from,
.menu-leave-to {
  opacity: 0;
}
</style>
