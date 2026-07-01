// Fetch currency settings during SSR so they're baked into the HTML payload.
// The client hydrates instantly — no separate /api/wc/settings call needed.

export default defineNuxtPlugin(async () => {
  const { fetchSettings } = useCurrency()
  await fetchSettings()
})
