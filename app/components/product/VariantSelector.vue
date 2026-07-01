<script setup lang="ts">
import type { NormalizedAttribute, NormalizedVariation } from '~/types/product'

const props = defineProps<{
  attributes: NormalizedAttribute[]
  variations: NormalizedVariation[]
  selected: Record<string, string>  // { "Color": "Blue", "Logo": "Yes" }
}>()

const emit = defineEmits<{
  select: [attributeName: string, value: string]
}>()

// Determine which options are available given the current selection of other attributes.
// An option is unavailable if no in-stock variation exists with that combination.
function isOptionAvailable(attrName: string, option: string): boolean {
  if (props.variations.length === 0) return true // No variation data — allow everything

  return props.variations.some((v) => {
    // Must match this option
    if (v.attributes[attrName] !== option && v.attributes[attrName] !== '') return false

    // Must match all other currently selected attributes
    for (const [key, val] of Object.entries(props.selected)) {
      if (key === attrName || !val) continue
      if (v.attributes[key] !== val && v.attributes[key] !== '') return false
    }

    return v.stockStatus !== 'outofstock'
  })
}

// Color hex helper
const COLOR_HEX_MAP: Record<string, string> = {
  black: '#1A1A15', white: '#FFFFFF', red: '#C0392B', blue: '#2980B9',
  green: '#27AE60', yellow: '#F1C40F', orange: '#E67E22', purple: '#8E44AD',
  pink: '#E91E8A', grey: '#95A5A6', gray: '#95A5A6', brown: '#8B4513',
  navy: '#1B2A4A', beige: '#D4C5A9', cream: '#FFFDD0', tan: '#D2B48C',
  olive: '#808000', maroon: '#800000', coral: '#FF7F50', teal: '#008080',
  charcoal: '#36454F', burgundy: '#800020', camel: '#C19A6B', sage: '#9CAF88',
  rust: '#B7410E', wine: '#722F37', forest: '#228B22', denim: '#1560BD',
}

function colorHex(name: string): string {
  return COLOR_HEX_MAP[name.toLowerCase().trim()] || '#CCCCCC'
}
</script>

<template>
  <div class="variants">
    <div
      v-for="attr in attributes"
      :key="attr.slug"
      class="variants__group"
    >
      <p class="variants__label">
        {{ attr.name }}:
        <span v-if="selected[attr.name]" class="variants__value">{{ selected[attr.name] }}</span>
        <span v-else class="variants__value variants__value--placeholder">Choose</span>
      </p>

      <!-- Color swatches -->
      <div
        v-if="attr.type === 'color'"
        class="variants__colors"
        role="radiogroup"
        :aria-label="`Select ${attr.name}`"
      >
        <button
          v-for="option in attr.options"
          :key="option"
          class="variants__swatch"
          :class="{
            'variants__swatch--active': option === selected[attr.name],
            'variants__swatch--unavailable': !isOptionAvailable(attr.name, option),
          }"
          :title="option"
          :aria-label="option"
          :aria-checked="option === selected[attr.name]"
          :disabled="!isOptionAvailable(attr.name, option)"
          role="radio"
          @click="emit('select', attr.name, option)"
        >
          <span class="variants__swatch-inner" :style="{ background: colorHex(option) }" />
        </button>
      </div>

      <!-- Button chips (size, or few options) -->
      <div
        v-else-if="attr.type === 'buttons'"
        class="variants__chips"
        role="radiogroup"
        :aria-label="`Select ${attr.name}`"
      >
        <button
          v-for="option in attr.options"
          :key="option"
          class="variants__chip"
          :class="{
            'variants__chip--active': option === selected[attr.name],
            'variants__chip--unavailable': !isOptionAvailable(attr.name, option),
          }"
          :aria-label="option"
          :aria-checked="option === selected[attr.name]"
          :disabled="!isOptionAvailable(attr.name, option)"
          role="radio"
          @click="emit('select', attr.name, option)"
        >
          {{ option }}
        </button>
      </div>

      <!-- Dropdown (many options or generic) -->
      <div v-else class="variants__select-wrap">
        <select
          class="variants__select"
          :value="selected[attr.name] || ''"
          :aria-label="`Select ${attr.name}`"
          @change="emit('select', attr.name, ($event.target as HTMLSelectElement).value)"
        >
          <option value="" disabled>Choose {{ attr.name.toLowerCase() }}</option>
          <option
            v-for="option in attr.options"
            :key="option"
            :value="option"
            :disabled="!isOptionAvailable(attr.name, option)"
          >
            {{ option }}{{ !isOptionAvailable(attr.name, option) ? ' (unavailable)' : '' }}
          </option>
        </select>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.variants {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.variants__group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.variants__label {
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
  margin: 0;
}

.variants__value {
  color: var(--ink);
  text-transform: none;
  letter-spacing: 0;

  &--placeholder {
    color: var(--muted);
    font-weight: 400;
  }
}

// --- Color swatches ---
.variants__colors {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.variants__swatch {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  padding: 2px;
  border: 2px solid transparent;
  background: transparent;
  cursor: pointer;
  transition: border-color 0.2s ease;

  &:hover:not(:disabled) {
    border-color: var(--muted);
  }

  &--active {
    border-color: var(--ink);
  }

  &--unavailable {
    opacity: 0.3;
    cursor: not-allowed;
  }
}

.variants__swatch-inner {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

// --- Button chips ---
.variants__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.variants__chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 48px;
  height: 38px;
  padding: 0 10px;
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--ink);
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;

  &:hover:not(:disabled) {
    border-color: var(--ink);
  }

  &--active {
    background: var(--ink);
    color: var(--paper);
    border-color: var(--ink);
  }

  &--unavailable {
    opacity: 0.35;
    cursor: not-allowed;
    text-decoration: line-through;
  }
}

// --- Dropdown ---
.variants__select-wrap {
  position: relative;
}

.variants__select {
  width: 100%;
  padding: 12px 36px 12px 14px;
  font-family: var(--font-body);
  font-size: 13px;
  color: var(--ink);
  background: var(--paper);
  border: 1px solid var(--line);
  appearance: none;
  cursor: pointer;
  outline: none;
  background-image: url("data:image/svg+xml,%3Csvg width='10' height='6' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%236F6B60' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 14px center;

  &:focus {
    border-color: var(--ink);
  }
}
</style>
