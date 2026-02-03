/**
 * Utility functions for currency operations
 */

import { CRYPTOCURRENCIES } from '@/lib/constants/cryptocurrencies';

/**
 * Check if a currency code is a cryptocurrency
 */
export function isCrypto(currencyCode: string): boolean {
  return CRYPTOCURRENCIES.some((c) => c.code === currencyCode);
}

/**
 * Check if a currency code is a fiat currency
 */
export function isFiat(currencyCode: string): boolean {
  return !isCrypto(currencyCode);
}
