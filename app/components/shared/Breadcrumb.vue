<script setup lang="ts">
interface BreadcrumbItem {
  label: string
  to?: string
}

defineProps<{
  items: BreadcrumbItem[]
}>()
</script>

<template>
  <nav aria-label="Breadcrumb" class="breadcrumb">
    <ol class="breadcrumb__list">
      <li
        v-for="(item, index) in items"
        :key="item.label"
        class="breadcrumb__item"
      >
        <NuxtLink
          v-if="item.to && index < items.length - 1"
          :to="item.to"
          class="breadcrumb__link link-underline"
        >
          {{ item.label }}
        </NuxtLink>
        <span v-else class="breadcrumb__current">{{ item.label }}</span>
        <span v-if="index < items.length - 1" class="breadcrumb__separator">&nbsp;/&nbsp;</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped lang="scss">
.breadcrumb {
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);

  &__list {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0;
    margin: 0;
    padding: 0;
  }

  &__item {
    display: flex;
    align-items: center;
  }

  &__link {
    color: var(--muted);
    cursor: pointer;
  }

  &__current {
    color: var(--ink);
  }

  &__separator {
    color: var(--muted);
  }
}
</style>
