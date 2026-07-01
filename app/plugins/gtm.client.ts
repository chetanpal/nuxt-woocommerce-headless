export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const gtmId = config.public.gtmId

  if (!gtmId || gtmId === 'GTM-XXXXXXX') return

  const consent = useCookieConsent()
  let gtmLoaded = false

  function loadGtm() {
    if (gtmLoaded) return
    gtmLoaded = true

    useHead({
      script: [
        {
          innerHTML: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${gtmId}');`,
          type: 'text/javascript',
        },
      ],
      noscript: [
        {
          innerHTML: `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
          tagPosition: 'bodyOpen',
        },
      ],
    })
  }

  // Load immediately if consent already given
  if (consent.canTrack.value) {
    loadGtm()
    return
  }

  // Watch for consent changes (user grants consent after page load)
  watch(consent.canTrack, (canTrack) => {
    if (canTrack) loadGtm()
  })
})
