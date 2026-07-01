// Format a number as currency.
// Uses Intl.NumberFormat — no hardcoded $ symbol.
// Currency is read from WooCommerce settings via useCurrency composable.

// Maps currency codes to their most common locale for proper formatting
const CURRENCY_LOCALE_MAP: Record<string, string> = {
  USD: 'en-US',
  EUR: 'de-DE',
  GBP: 'en-GB',
  AUD: 'en-AU',
  CAD: 'en-CA',
  JPY: 'ja-JP',
  INR: 'en-IN',
  BDT: 'bn-BD',
  PKR: 'en-PK',
  AED: 'ar-AE',
  SAR: 'ar-SA',
  SGD: 'en-SG',
  MYR: 'ms-MY',
  SEK: 'sv-SE',
  NOK: 'nb-NO',
  DKK: 'da-DK',
  CHF: 'de-CH',
  NZD: 'en-NZ',
  ZAR: 'en-ZA',
  BRL: 'pt-BR',
  MXN: 'es-MX',
  CNY: 'zh-CN',
  KRW: 'ko-KR',
  TRY: 'tr-TR',
  PLN: 'pl-PL',
  THB: 'th-TH',
  IDR: 'id-ID',
  PHP: 'fil-PH',
  VND: 'vi-VN',
  TWD: 'zh-TW',
  HKD: 'zh-HK',
  RUB: 'ru-RU',
  CZK: 'cs-CZ',
  HUF: 'hu-HU',
  ILS: 'he-IL',
  CLP: 'es-CL',
  ARS: 'es-AR',
  COP: 'es-CO',
  PEN: 'es-PE',
  NGN: 'en-NG',
  KES: 'en-KE',
  EGP: 'ar-EG',
  QAR: 'ar-QA',
  KWD: 'ar-KW',
  BHD: 'ar-BH',
  OMR: 'ar-OM',
}

function getLocaleForCurrency(currency: string): string {
  return CURRENCY_LOCALE_MAP[currency] || 'en-US'
}

// Cache formatter instances by currency+locale key to avoid repeated construction
const formatterCache = new Map<string, Intl.NumberFormat>()

export function formatCurrency(
  amount: number,
  currency?: string,
  locale?: string,
): string {
  // Get currency from WC settings if not explicitly provided
  const resolvedCurrency = currency || getStoreCurrency()
  const resolvedLocale = locale || getLocaleForCurrency(resolvedCurrency)

  const cacheKey = `${resolvedLocale}:${resolvedCurrency}`
  let formatter = formatterCache.get(cacheKey)
  if (!formatter) {
    formatter = new Intl.NumberFormat(resolvedLocale, {
      style: 'currency',
      currency: resolvedCurrency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
    formatterCache.set(cacheKey, formatter)
  }

  return formatter.format(amount)
}
