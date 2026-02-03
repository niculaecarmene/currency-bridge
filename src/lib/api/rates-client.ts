/**
 * Client-side API functions for fetching exchange rates
 */

import { ExchangeRates } from '@/types/currency';
import { getCachedRates, setCachedRates } from '@/lib/cache/rates-cache';
import { getCachedCryptoRates, setCachedCryptoRates } from '@/lib/cache/crypto-cache';
import { isCrypto } from '@/lib/utils/currency-utils';

/**
 * Fetch fiat exchange rates for a base currency
 * Uses cache if available and not expired
 */
export async function fetchFiatRates(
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
 * Fetch cryptocurrency rates in a given fiat currency
 * Uses cache if available and not expired
 */
export async function fetchCryptoRates(
  vsCurrency: string,
  forceRefresh = false
): Promise<Record<string, number>> {
  // Check cache first (unless force refresh)
  if (!forceRefresh) {
    const cached = getCachedCryptoRates(vsCurrency);
    if (cached) {
      return cached.data;
    }
  }

  // Fetch from API
  const response = await fetch(`/api/crypto-rates?vs_currency=${vsCurrency}`);

  if (!response.ok) {
    throw new Error('Failed to fetch crypto rates');
  }

  const data = await response.json();

  // Cache the result
  setCachedCryptoRates(vsCurrency, data.rates);

  return data.rates;
}

/**
 * Fetch combined fiat and crypto rates
 * Returns fiat rates with crypto rates merged in
 */
export async function fetchExchangeRates(
  baseCurrency: string,
  forceRefresh = false
): Promise<ExchangeRates> {
  // Fetch both fiat and crypto rates in parallel
  const [fiatRates, cryptoRates] = await Promise.all([
    fetchFiatRates(baseCurrency, forceRefresh),
    fetchCryptoRates(baseCurrency, forceRefresh),
  ]);

  // Merge crypto rates into fiat rates
  const combinedRates: ExchangeRates = {
    ...fiatRates,
    rates: {
      ...fiatRates.rates,
      ...cryptoRates,
    },
  };

  return combinedRates;
}

/**
 * Get exchange rate between two currencies
 * Handles both fiat and crypto conversions
 */
export function getExchangeRate(
  rates: ExchangeRates,
  fromCurrency: string,
  toCurrency: string
): number {
  const fromIsCrypto = isCrypto(fromCurrency);
  const toIsCrypto = isCrypto(toCurrency);

  // Same currency
  if (fromCurrency === toCurrency) return 1;

  // Fiat to Fiat conversion (standard rate logic)
  if (!fromIsCrypto && !toIsCrypto) {
    if (rates.base === fromCurrency) {
      return rates.rates[toCurrency] || 0;
    }
    if (rates.base === toCurrency) {
      const fromRate = rates.rates[fromCurrency];
      return fromRate ? 1 / fromRate : 0;
    }
    const fromRate = rates.rates[fromCurrency];
    const toRate = rates.rates[toCurrency];
    if (!fromRate || !toRate) return 0;
    return toRate / fromRate;
  }

  // Fiat to Crypto conversion
  if (!fromIsCrypto && toIsCrypto) {
    const cryptoPrice = rates.rates[toCurrency];
    if (!cryptoPrice) return 0;

    // If converting from base currency
    if (rates.base === fromCurrency) {
      return 1 / cryptoPrice; // 1 USD / 78000 = 0.0000128 BTC
    }

    // Convert through base currency first
    const fiatRate = getExchangeRate(rates, fromCurrency, rates.base);
    return fiatRate / cryptoPrice;
  }

  // Crypto to Fiat conversion
  if (fromIsCrypto && !toIsCrypto) {
    const cryptoPrice = rates.rates[fromCurrency];
    if (!cryptoPrice) return 0;

    // If converting to base currency
    if (rates.base === toCurrency) {
      return cryptoPrice; // 1 BTC * 78000 = 78000 USD
    }

    // Convert through base currency
    const fiatRate = getExchangeRate(rates, rates.base, toCurrency);
    return cryptoPrice * fiatRate;
  }

  // Crypto to Crypto conversion (through base currency)
  if (fromIsCrypto && toIsCrypto) {
    const fromPrice = rates.rates[fromCurrency];
    const toPrice = rates.rates[toCurrency];
    if (!fromPrice || !toPrice) return 0;

    // Convert from -> base -> to
    return fromPrice / toPrice;
  }

  return 0;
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
