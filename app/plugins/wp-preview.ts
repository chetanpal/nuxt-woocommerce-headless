export default defineNuxtPlugin(() => {
  const route = useRoute()

  // Enable WP preview mode when ?preview=true&token=xxx is in URL
  if (route.query.preview === 'true' && route.query.token) {
    useState('wp-preview-token', () => route.query.token as string)
  }
})
