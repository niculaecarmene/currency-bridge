import { getCurrencyFromCountry, getCurrencyFromLocale } from './country-to-currency';

const DEFAULT_CURRENCY = 'EUR';
const DEFAULT_CRYPTO = 'BTC';

export interface DetectedCurrency {
  currencyA: string;
  currencyB: string;
  crypto: string;
  source: 'geolocation' | 'locale' | 'default';
}

/**
 * Detect user's currency based on location
 */
export async function detectUserCurrency(): Promise<DetectedCurrency> {
  // Try IP-based geolocation first
  try {
    const response = await fetch('/api/geolocation');

    if (response.ok) {
      const data = await response.json();
      const currency = getCurrencyFromCountry(data.countryCode);

      if (currency) {
        return {
          currencyA: currency,
          currencyB: getSecondaryCurrency(currency),
          crypto: DEFAULT_CRYPTO,
          source: 'geolocation',
        };
      }
    }
  } catch (error) {
    console.warn('IP geolocation failed, trying browser locale');
  }

  // Fallback to browser locale
  if (typeof navigator !== 'undefined' && navigator.language) {
    const currency = getCurrencyFromLocale(navigator.language);

    if (currency) {
      return {
        currencyA: currency,
        currencyB: getSecondaryCurrency(currency),
        crypto: DEFAULT_CRYPTO,
        source: 'locale',
      };
    }
  }

  // Final fallback to default
  return {
    currencyA: DEFAULT_CURRENCY,
    currencyB: getSecondaryCurrency(DEFAULT_CURRENCY),
    crypto: DEFAULT_CRYPTO,
    source: 'default',
  };
}

/**
 * Get a sensible secondary currency based on the primary currency
 */
function getSecondaryCurrency(primaryCurrency: string): string {
  // If primary is EUR, suggest USD
  if (primaryCurrency === 'EUR') return 'USD';

  // If primary is USD, suggest EUR
  if (primaryCurrency === 'USD') return 'EUR';

  // For other currencies, default to EUR
  return 'EUR';
}
