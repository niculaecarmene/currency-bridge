/**
 * Exchange rate caching utilities
 */

import { ExchangeRates } from '@/types/currency';

const CACHE_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds
const CACHE_KEY_PREFIX = 'currencyBridge_rates_';

export interface CachedRates {
  data: ExchangeRates;
  timestamp: number;
}

/**
 * Get cached rates for a base currency
 */
export function getCachedRates(baseCurrency: string): ExchangeRates | null {
  if (typeof window === 'undefined') return null;

  try {
    const cacheKey = CACHE_KEY_PREFIX + baseCurrency;
    const cached = localStorage.getItem(cacheKey);

    if (!cached) return null;

    const parsed: CachedRates = JSON.parse(cached);
    const now = Date.now();

    // Check if cache is expired
    if (now - parsed.timestamp > CACHE_DURATION) {
      localStorage.removeItem(cacheKey);
      return null;
    }

    return parsed.data;
  } catch (error) {
    console.error('Error reading cached rates:', error);
    return null;
  }
}

/**
 * Save rates to cache
 */
export function setCachedRates(baseCurrency: string, rates: ExchangeRates): void {
  if (typeof window === 'undefined') return;

  try {
    const cacheKey = CACHE_KEY_PREFIX + baseCurrency;
    const cached: CachedRates = {
      data: rates,
      timestamp: Date.now(),
    };

    localStorage.setItem(cacheKey, JSON.stringify(cached));
  } catch (error) {
    console.error('Error saving cached rates:', error);
  }
}

/**
 * Clear all cached rates
 */
export function clearCachedRates(): void {
  if (typeof window === 'undefined') return;

  try {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith(CACHE_KEY_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
  } catch (error) {
    console.error('Error clearing cached rates:', error);
  }
}

/**
 * Get cache age in minutes
 */
export function getCacheAge(baseCurrency: string): number | null {
  if (typeof window === 'undefined') return null;

  try {
    const cacheKey = CACHE_KEY_PREFIX + baseCurrency;
    const cached = localStorage.getItem(cacheKey);

    if (!cached) return null;

    const parsed: CachedRates = JSON.parse(cached);
    const ageMs = Date.now() - parsed.timestamp;
    return Math.floor(ageMs / 60000); // Convert to minutes
  } catch (error) {
    return null;
  }
}
