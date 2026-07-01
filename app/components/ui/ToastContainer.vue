<script setup lang="ts">
const ui = useUiStore()
</script>

<template>
  <Teleport to="body">
    <div v-if="ui.toasts.length" class="toast-container" aria-live="polite">
      <UiToast
        v-for="toast in ui.toasts"
        :key="toast.id"
        :toast="toast"
        @dismiss="ui.removeToast"
      />
    </div>
  </Teleport>
</template>

<style scoped lang="scss">
.toast-container {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: var(--z-toast);
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 400px;
  width: calc(100vw - 48px);
}
</style>
