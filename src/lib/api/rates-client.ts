/**
 * Client-side API functions for fetching exchange rates
 */

import { ExchangeRates } from '@/types/currency';
import { getCachedRates, setCachedRates } from '@/lib/cache/rates-cache';

/**
 * Fetch exchange rates for a base currency
 * Uses cache if available and not expired
 */
export async function fetchExchangeRates(
  baseCurrency: string,
  forceRefresh = false
): Promise<ExchangeRates> {
  // Check cache first (unless force refresh)
  if (!forceRefresh) {
    const cached = getCachedRates(baseCurrency);
    if (cached) {
      return cached;
    }
  }

  // Fetch from API
  const response = await fetch(`/api/rates?base=${baseCurrency}`);

  if (!response.ok) {
    throw new Error('Failed to fetch exchange rates');
  }

  const rates: ExchangeRates = await response.json();

  // Cache the result
  setCachedRates(baseCurrency, rates);

  return rates;
}

/**
 * Get exchange rate between two currencies
 */
export function getExchangeRate(
  rates: ExchangeRates,
  fromCurrency: string,
  toCurrency: string
): number {
  // If base currency is the same as fromCurrency
  if (rates.base === fromCurrency) {
    return rates.rates[toCurrency] || 0;
  }

  // If base currency is the same as toCurrency
  if (rates.base === toCurrency) {
    const fromRate = rates.rates[fromCurrency];
    return fromRate ? 1 / fromRate : 0;
  }

  // Convert through base currency
  const fromRate = rates.rates[fromCurrency];
  const toRate = rates.rates[toCurrency];

  if (!fromRate || !toRate) return 0;

  return toRate / fromRate;
}

/**
 * Convert amount from one currency to another
 */
export function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rates: ExchangeRates
): number {
  if (fromCurrency === toCurrency) return amount;

  const rate = getExchangeRate(rates, fromCurrency, toCurrency);
  return amount * rate;
}

/**
 * Format number with appropriate decimal places
 */
export function formatAmount(amount: number, isCrypto = false): string {
  if (isCrypto) {
    // Crypto: up to 8 decimal places, remove trailing zeros
    return amount.toFixed(8).replace(/\.?0+$/, '');
  }

  // Fiat: 2 decimal places
  return amount.toFixed(2);
}
