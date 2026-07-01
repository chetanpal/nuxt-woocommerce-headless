// GET /api/wc/settings — Fetch WooCommerce store settings (currency, locale)

export default defineCachedEventHandler(async () => {
  try {
    const general = await wcFetch<{ id: string; value: string }[]>('settings/general')

    const currency = general.find(s => s.id === 'woocommerce_currency')?.value || 'USD'
    const currencyPos = general.find(s => s.id === 'woocommerce_currency_pos')?.value || 'left'
    const thousandSep = general.find(s => s.id === 'woocommerce_price_thousand_sep')?.value || ','
    const decimalSep = general.find(s => s.id === 'woocommerce_price_decimal_sep')?.value || '.'
    const decimals = general.find(s => s.id === 'woocommerce_price_num_decimals')?.value || '2'

    return {
      currency,
      currencyPos,
      thousandSep,
      decimalSep,
      decimals: parseInt(decimals, 10),
    }
  }
  catch {
    return {
      currency: 'USD',
      currencyPos: 'left',
      thousandSep: ',',
      decimalSep: '.',
      decimals: 2,
    }
  }
}, {
  maxAge: 3600,
  getKey: () => 'wc-settings',
})
