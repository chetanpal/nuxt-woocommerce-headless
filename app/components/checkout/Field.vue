<script setup lang="ts">
import type { CheckoutFieldConfig } from '~/composables/useCheckoutForm'

const props = defineProps<{
  field: CheckoutFieldConfig
  modelValue: string
  error?: string
  touched?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: [name: string]
}>()

function handleInput(e: Event) {
  const value = (e.target as HTMLInputElement).value
  emit('update:modelValue', value)
}

function handleBlur() {
  emit('blur', props.field.name)
}

const fieldId = computed(() => `co-${props.field.name}`)
const hasError = computed(() => props.touched && !!props.error)
</script>

<template>
  <div
    class="checkout-field"
    :class="{
      'checkout-field--error': hasError,
      'checkout-field--half': field.half,
      'checkout-field--full': !field.half,
    }"
  >
    <label class="checkout-field__label" :for="fieldId">
      {{ field.label }}
      <span v-if="field.optional" class="checkout-field__optional">(optional)</span>
    </label>

    <!-- Select -->
    <select
      v-if="field.type === 'select'"
      :id="fieldId"
      class="checkout-field__input checkout-field__select"
      :autocomplete="field.autocomplete"
      :value="modelValue"
      @change="handleInput"
      @blur="handleBlur"
    >
      <option
        v-for="opt in field.options"
        :key="opt.value"
        :value="opt.value"
      >
        {{ opt.label }}
      </option>
    </select>

    <!-- Input -->
    <input
      v-else
      :id="fieldId"
      class="checkout-field__input"
      :type="field.type"
      :autocomplete="field.autocomplete"
      :placeholder="field.placeholder"
      :value="modelValue"
      @input="handleInput"
      @blur="handleBlur"
    />

    <span v-if="hasError" class="checkout-field__error">{{ error }}</span>
  </div>
</template>

<style scoped lang="scss">
.checkout-field {
  display: flex;
  flex-direction: column;
  gap: 6px;

  &--full {
    grid-column: 1 / -1;
  }

  &__label {
    font-family: var(--font-body);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
  }

  &__optional {
    font-weight: 400;
    text-transform: none;
    letter-spacing: 0;
  }

  &__input {
    width: 100%;
    padding: 14px 16px;
    font-family: var(--font-body);
    font-size: 16px; // 16px prevents iOS zoom
    color: var(--ink);
    background: var(--card);
    border: 1px solid var(--line);
    outline: none;
    transition: border-color 0.2s ease;
    box-sizing: border-box;
    border-radius: 0;
    -webkit-appearance: none;

    &::placeholder {
      color: var(--muted);
      opacity: 0.5;
    }

    &:focus {
      border-color: var(--ink);
    }
  }

  &__select {
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23111' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 16px center;
    padding-right: 40px;
    cursor: pointer;
  }

  &__error {
    font-family: var(--font-body);
    font-size: 12px;
    color: #B44;
    line-height: 1.3;
  }

  &--error &__input {
    border-color: #B44;
  }

  &--error &__label {
    color: #B44;
  }
}
</style>
