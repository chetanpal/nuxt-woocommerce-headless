<script setup lang="ts">
defineProps<{
  categories: { name: string; slug: string }[]
  selected: string
}>()

const emit = defineEmits<{
  select: [slug: string]
}>()
</script>

<template>
  <nav aria-label="Product categories">
    <ul class="chips">
      <li v-for="cat in categories" :key="cat.slug">
        <button
          class="chip"
          :class="{ 'chip--active': cat.slug === selected }"
          :aria-pressed="cat.slug === selected"
          @click="emit('select', cat.slug)"
        >
          {{ cat.name }}
        </button>
      </li>
    </ul>
  </nav>
</template>

<style scoped lang="scss">
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.chip {
  display: inline-flex;
  align-items: center;
  padding: 11px 17px;
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  border: 1px solid var(--ink);
  background: transparent;
  color: var(--ink);
  transition: background 0.2s ease, color 0.2s ease;
  white-space: nowrap;

  &:hover {
    background: var(--ink);
    color: var(--paper);
  }

  &--active {
    background: var(--ink);
    color: var(--paper);
  }
}
</style>
