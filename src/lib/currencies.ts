export interface Currency {
  code: string
  name: string
  /** ISO 3166 country code used for the flag (flag-icons). */
  flag: string
  symbol: string
}

/** 36 fiat currencies supported by the Frankfurter v2 API. */
export const CURRENCIES: readonly Currency[] = [
  { code: 'USD', name: 'US Dollar', flag: 'us', symbol: '$' },
  { code: 'EUR', name: 'Euro', flag: 'eu', symbol: '€' },
  { code: 'UAH', name: 'Ukrainian Hryvnia', flag: 'ua', symbol: '₴' },
  { code: 'GBP', name: 'British Pound', flag: 'gb', symbol: '£' },
  { code: 'PLN', name: 'Polish Złoty', flag: 'pl', symbol: 'zł' },
  { code: 'JPY', name: 'Japanese Yen', flag: 'jp', symbol: '¥' },
  { code: 'CHF', name: 'Swiss Franc', flag: 'ch', symbol: 'Fr' },
  { code: 'CAD', name: 'Canadian Dollar', flag: 'ca', symbol: '$' },
  { code: 'AUD', name: 'Australian Dollar', flag: 'au', symbol: '$' },
  { code: 'CNY', name: 'Chinese Yuan', flag: 'cn', symbol: '¥' },
  { code: 'CZK', name: 'Czech Koruna', flag: 'cz', symbol: 'Kč' },
  { code: 'DKK', name: 'Danish Krone', flag: 'dk', symbol: 'kr' },
  { code: 'SEK', name: 'Swedish Krona', flag: 'se', symbol: 'kr' },
  { code: 'NOK', name: 'Norwegian Krone', flag: 'no', symbol: 'kr' },
  { code: 'HUF', name: 'Hungarian Forint', flag: 'hu', symbol: 'Ft' },
  { code: 'RON', name: 'Romanian Leu', flag: 'ro', symbol: 'lei' },
  { code: 'MDL', name: 'Moldovan Leu', flag: 'md', symbol: 'L' },
  { code: 'GEL', name: 'Georgian Lari', flag: 'ge', symbol: '₾' },
  { code: 'TRY', name: 'Turkish Lira', flag: 'tr', symbol: '₺' },
  { code: 'KZT', name: 'Kazakhstani Tenge', flag: 'kz', symbol: '₸' },
  { code: 'AED', name: 'UAE Dirham', flag: 'ae', symbol: 'د.إ' },
  { code: 'SAR', name: 'Saudi Riyal', flag: 'sa', symbol: '﷼' },
  { code: 'ILS', name: 'Israeli Shekel', flag: 'il', symbol: '₪' },
  { code: 'INR', name: 'Indian Rupee', flag: 'in', symbol: '₹' },
  { code: 'KRW', name: 'South Korean Won', flag: 'kr', symbol: '₩' },
  { code: 'SGD', name: 'Singapore Dollar', flag: 'sg', symbol: '$' },
  { code: 'HKD', name: 'Hong Kong Dollar', flag: 'hk', symbol: '$' },
  { code: 'THB', name: 'Thai Baht', flag: 'th', symbol: '฿' },
  { code: 'IDR', name: 'Indonesian Rupiah', flag: 'id', symbol: 'Rp' },
  { code: 'MYR', name: 'Malaysian Ringgit', flag: 'my', symbol: 'RM' },
  { code: 'PHP', name: 'Philippine Peso', flag: 'ph', symbol: '₱' },
  { code: 'NZD', name: 'New Zealand Dollar', flag: 'nz', symbol: '$' },
  { code: 'BRL', name: 'Brazilian Real', flag: 'br', symbol: 'R$' },
  { code: 'MXN', name: 'Mexican Peso', flag: 'mx', symbol: '$' },
  { code: 'ZAR', name: 'South African Rand', flag: 'za', symbol: 'R' },
  { code: 'ISK', name: 'Icelandic Króna', flag: 'is', symbol: 'kr' },
]

export const CURRENCY_CODES = CURRENCIES.map((c) => c.code)

const byCode = new Map(CURRENCIES.map((c) => [c.code, c]))
export function getCurrency(code: string): Currency {
  return byCode.get(code) ?? { code, name: code, flag: 'xx', symbol: '' }
}

/** Lower-case and strip accents, so "zloty" finds "Złoty" and "krona" finds "Króna". */
const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')

export function searchCurrencies(query: string): Currency[] {
  const q = fold(query.trim())
  if (!q) return [...CURRENCIES]
  return CURRENCIES.filter((c) => fold(c.code).includes(q) || fold(c.name).includes(q))
}
