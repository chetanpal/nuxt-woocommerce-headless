<script setup lang="ts">
const props = defineProps<{
  progress: number
  remaining: number | null
}>()

const message = computed(() => {
  if (props.remaining === null) return 'You qualify for free shipping!'
  return `${formatCurrency(props.remaining)} away from free shipping`
})
</script>

<template>
  <div class="free-shipping" :class="{ 'free-shipping--complete': remaining === null }">
    <p class="free-shipping__text">{{ message }}</p>
    <div class="free-shipping__track">
      <div
        class="free-shipping__fill"
        :style="{ width: `${Math.min(progress, 100)}%` }"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.free-shipping {
  padding: 16px 0;

  &__text {
    font-family: var(--font-body);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted);
    margin: 0 0 10px;
    text-align: center;
  }

  &--complete &__text {
    color: var(--accent);
  }

  &__track {
    height: 4px;
    background: var(--line);
    border-radius: 2px;
    overflow: hidden;
  }

  &__fill {
    height: 100%;
    background: var(--accent);
    border-radius: 2px;
    transition: width 0.4s ease;
  }
}
</style>
