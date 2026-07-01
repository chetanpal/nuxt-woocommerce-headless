<script setup lang="ts">
defineProps<{
  label: string
  variant?: 'default' | 'accent' | 'outline'
}>()
</script>

<template>
  <span
    :class="['badge', `badge--${variant || 'default'}`]"
  >
    {{ label }}
  </span>
</template>

<style scoped lang="scss">
.badge {
  display: inline-block;
  font-family: var(--font-body);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  padding: 6px 10px;
  line-height: 1;

  &--default {
    background: var(--paper);
    color: var(--ink);
  }

  &--accent {
    background: var(--accent);
    color: var(--paper);
  }

  &--outline {
    background: transparent;
    color: var(--muted);
    border: 1px solid var(--line);
  }
}
</style>
