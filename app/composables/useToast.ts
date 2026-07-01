// Toast composable — convenience wrapper around the UI store toasts.

export function useToast() {
  const ui = useUiStore()

  return {
    success: (message: string) => ui.addToast(message, 'success'),
    error: (message: string) => ui.addToast(message, 'error'),
    info: (message: string) => ui.addToast(message, 'info'),
    dismiss: (id: string) => ui.removeToast(id),
    toasts: computed(() => ui.toasts),
  }
}
