import { APP_CURRENCY, APP_LOCALE } from '@/lib/config'

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat(APP_LOCALE, {
    style: 'currency',
    currency: APP_CURRENCY,
    maximumFractionDigits: 0,
  }).format(value)
}

export const formatChartCurrency = (value: number) => {
  return `Gs. ${Number(value).toLocaleString(APP_LOCALE)}`
}
