/**
 * Supported fiat currencies with country flags
 */

import { Currency } from '@/types/currency';

export const CURRENCIES: Currency[] = [
  { code: 'EUR', name: 'Euro', symbol: '€', flag: '🇪🇺', type: 'fiat' },
  { code: 'USD', name: 'US Dollar', symbol: '$', flag: '🇺🇸', type: 'fiat' },
  { code: 'GBP', name: 'British Pound', symbol: '£', flag: '🇬🇧', type: 'fiat' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', flag: '🇯🇵', type: 'fiat' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'Fr', flag: '🇨🇭', type: 'fiat' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', flag: '🇨🇦', type: 'fiat' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', flag: '🇦🇺', type: 'fiat' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', flag: '🇨🇳', type: 'fiat' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', flag: '🇮🇳', type: 'fiat' },
  { code: 'RON', name: 'Romanian Leu', symbol: 'lei', flag: '🇷🇴', type: 'fiat' },
  { code: 'BGN', name: 'Bulgarian Lev', symbol: 'лв', flag: '🇧🇬', type: 'fiat' },
  { code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft', flag: '🇭🇺', type: 'fiat' },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'zł', flag: '🇵🇱', type: 'fiat' },
  { code: 'CZK', name: 'Czech Koruna', symbol: 'Kč', flag: '🇨🇿', type: 'fiat' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', flag: '🇸🇪', type: 'fiat' },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', flag: '🇳🇴', type: 'fiat' },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr', flag: '🇩🇰', type: 'fiat' },
  { code: 'HRK', name: 'Croatian Kuna', symbol: 'kn', flag: '🇭🇷', type: 'fiat' },
  { code: 'RUB', name: 'Russian Ruble', symbol: '₽', flag: '🇷🇺', type: 'fiat' },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺', flag: '🇹🇷', type: 'fiat' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', flag: '🇧🇷', type: 'fiat' },
  { code: 'MXN', name: 'Mexican Peso', symbol: '$', flag: '🇲🇽', type: 'fiat' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', flag: '🇿🇦', type: 'fiat' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', flag: '🇸🇬', type: 'fiat' },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', flag: '🇭🇰', type: 'fiat' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', flag: '🇰🇷', type: 'fiat' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', flag: '🇳🇿', type: 'fiat' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿', flag: '🇹🇭', type: 'fiat' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', flag: '🇲🇾', type: 'fiat' },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', flag: '🇮🇩', type: 'fiat' },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', flag: '🇵🇭', type: 'fiat' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', flag: '🇦🇪', type: 'fiat' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼', flag: '🇸🇦', type: 'fiat' },
  { code: 'ILS', name: 'Israeli Shekel', symbol: '₪', flag: '🇮🇱', type: 'fiat' },
  { code: 'ARS', name: 'Argentine Peso', symbol: '$', flag: '🇦🇷', type: 'fiat' },
  { code: 'CLP', name: 'Chilean Peso', symbol: '$', flag: '🇨🇱', type: 'fiat' },
  { code: 'COP', name: 'Colombian Peso', symbol: '$', flag: '🇨🇴', type: 'fiat' },
  { code: 'EGP', name: 'Egyptian Pound', symbol: '£', flag: '🇪🇬', type: 'fiat' },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: '₨', flag: '🇵🇰', type: 'fiat' },
  { code: 'VND', name: 'Vietnamese Dong', symbol: '₫', flag: '🇻🇳', type: 'fiat' },
];

/**
 * Get currency by code
 */
export function getCurrencyByCode(code: string): Currency | undefined {
  return CURRENCIES.find((c) => c.code === code);
}

/**
 * Get currency display name with flag
 */
export function getCurrencyDisplay(code: string): string {
  const currency = getCurrencyByCode(code);
  if (!currency) return code;
  return `${currency.flag} ${currency.code} - ${currency.name}`;
}
