<script setup lang="ts">
defineProps<{
  availability: string
  delivery: string
  returns: string
}>()

interface MetaRow {
  label: string
  value: string
}
</script>

<template>
  <dl class="meta">
    <div class="meta__row">
      <dt class="meta__label">Availability</dt>
      <dd class="meta__value">{{ availability }}</dd>
    </div>
    <div class="meta__row">
      <dt class="meta__label">Delivery</dt>
      <dd class="meta__value">{{ delivery }}</dd>
    </div>
    <div class="meta__row">
      <dt class="meta__label">Returns</dt>
      <dd class="meta__value">{{ returns }}</dd>
    </div>
  </dl>
</template>

<style scoped lang="scss">
.meta {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
}

.meta__row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px solid var(--line);

  &:first-child {
    border-top: 1px solid var(--line);
  }
}

.meta__label {
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
  flex-shrink: 0;
}

.meta__value {
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
  margin: 0;
  text-align: right;
}
</style>
