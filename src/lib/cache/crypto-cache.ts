/**
 * Cryptocurrency rate caching utilities
 * Shorter cache duration due to crypto volatility
 */

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds
const CACHE_KEY_PREFIX = 'currencyBridge_crypto_';

export interface CachedCryptoRates {
  data: Record<string, number>;
  timestamp: number;
  base: string;
}

/**
 * Get cached crypto rates for a base currency
 */
export function getCachedCryptoRates(baseCurrency: string): CachedCryptoRates | null {
  if (typeof window === 'undefined') return null;

  try {
    const cacheKey = CACHE_KEY_PREFIX + baseCurrency;
    const cached = localStorage.getItem(cacheKey);

    if (!cached) return null;

    const parsed: CachedCryptoRates = JSON.parse(cached);
    const now = Date.now();

    // Check if cache is expired (5 minutes for crypto)
    if (now - parsed.timestamp > CACHE_DURATION) {
      localStorage.removeItem(cacheKey);
      return null;
    }

    return parsed;
  } catch (error) {
    console.error('Error reading cached crypto rates:', error);
    return null;
  }
}

/**
 * Save crypto rates to cache
 */
export function setCachedCryptoRates(baseCurrency: string, rates: Record<string, number>): void {
  if (typeof window === 'undefined') return;

  try {
    const cacheKey = CACHE_KEY_PREFIX + baseCurrency;
    const cached: CachedCryptoRates = {
      data: rates,
      timestamp: Date.now(),
      base: baseCurrency,
    };

    localStorage.setItem(cacheKey, JSON.stringify(cached));
  } catch (error) {
    console.error('Error saving cached crypto rates:', error);
  }
}

/**
 * Clear all cached crypto rates
 */
export function clearCachedCryptoRates(): void {
  if (typeof window === 'undefined') return;

  try {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith(CACHE_KEY_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
  } catch (error) {
    console.error('Error clearing cached crypto rates:', error);
  }
}
