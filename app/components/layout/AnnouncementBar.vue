<script setup lang="ts">
defineProps<{
  message?: string
}>()

const config = useRuntimeConfig()
const threshold = Number(config.public.freeShippingThreshold) || 0
const defaultMessage = threshold > 0
  ? `Complimentary shipping over ${formatCurrency(threshold)} — worldwide`
  : 'Complimentary shipping on select orders — worldwide'
</script>

<template>
  <div class="announcement-bar">
    {{ message || defaultMessage }}
  </div>
</template>

<style scoped lang="scss">
.announcement-bar {
  background: var(--accent);
  color: var(--paper);
  text-align: center;
  padding: 10px 16px;
  font-size: 11px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}
</style>
