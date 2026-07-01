<script setup lang="ts">
import { fonts } from '~/config/site'

const { public: { siteName } } = useRuntimeConfig()
const fontsUrl = fonts.url

useHead({
  titleTemplate: `%s — ${siteName}`,
  htmlAttrs: { lang: 'en' },
  link: [
    ...fonts.preconnect.map((href, i) => ({
      rel: 'preconnect' as const,
      href,
      ...(i > 0 ? { crossorigin: '' } : {}),
    })),
    // Preload fonts as non-render-blocking, swap to stylesheet on load
    { rel: 'preload', as: 'style', href: fontsUrl },
    { rel: 'stylesheet', href: fontsUrl, media: 'print', onload: "this.media='all'" },
  ],
  // Fallback noscript for non-JS browsers
  noscript: [
    `<link rel="stylesheet" href="${fontsUrl}">`,
  ],
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
  ],
})
</script>

<template>
  <div>
    <NuxtRouteAnnouncer />
    <LayoutAnnouncementBar />
    <LayoutSiteHeader />
    <LayoutMobileMenu />
    <LayoutCartDrawer />

    <NuxtLoadingIndicator color="var(--accent)" />
    <NuxtPage />

    <LayoutSiteFooter />

    <SharedBackToTop />
    <UiToastContainer />
    <UiCookieBanner />
  </div>
</template>
