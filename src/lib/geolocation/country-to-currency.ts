/**
 * Map country codes (ISO 3166-1 alpha-2) to currency codes
 */

export const COUNTRY_TO_CURRENCY: Record<string, string> = {
  // European Union & Europe
  AT: 'EUR', // Austria
  BE: 'EUR', // Belgium
  CY: 'EUR', // Cyprus
  EE: 'EUR', // Estonia
  FI: 'EUR', // Finland
  FR: 'EUR', // France
  DE: 'EUR', // Germany
  GR: 'EUR', // Greece
  IE: 'EUR', // Ireland
  IT: 'EUR', // Italy
  LV: 'EUR', // Latvia
  LT: 'EUR', // Lithuania
  LU: 'EUR', // Luxembourg
  MT: 'EUR', // Malta
  NL: 'EUR', // Netherlands
  PT: 'EUR', // Portugal
  SK: 'EUR', // Slovakia
  SI: 'EUR', // Slovenia
  ES: 'EUR', // Spain

  // Other European countries
  GB: 'GBP', // United Kingdom
  CH: 'CHF', // Switzerland
  NO: 'NOK', // Norway
  SE: 'SEK', // Sweden
  DK: 'DKK', // Denmark
  PL: 'PLN', // Poland
  CZ: 'CZK', // Czech Republic
  HU: 'HUF', // Hungary
  RO: 'RON', // Romania
  BG: 'BGN', // Bulgaria
  HR: 'HRK', // Croatia
  RU: 'RUB', // Russia
  TR: 'TRY', // Turkey

  // Americas
  US: 'USD', // United States
  CA: 'CAD', // Canada
  MX: 'MXN', // Mexico
  BR: 'BRL', // Brazil
  AR: 'ARS', // Argentina
  CL: 'CLP', // Chile
  CO: 'COP', // Colombia

  // Asia
  JP: 'JPY', // Japan
  CN: 'CNY', // China
  IN: 'INR', // India
  KR: 'KRW', // South Korea
  SG: 'SGD', // Singapore
  HK: 'HKD', // Hong Kong
  TH: 'THB', // Thailand
  MY: 'MYR', // Malaysia
  ID: 'IDR', // Indonesia
  PH: 'PHP', // Philippines
  VN: 'VND', // Vietnam
  PK: 'PKR', // Pakistan

  // Middle East
  AE: 'AED', // UAE
  SA: 'SAR', // Saudi Arabia
  IL: 'ILS', // Israel

  // Africa
  ZA: 'ZAR', // South Africa
  EG: 'EGP', // Egypt

  // Oceania
  AU: 'AUD', // Australia
  NZ: 'NZD', // New Zealand
};

/**
 * Get currency code from country code
 */
export function getCurrencyFromCountry(countryCode: string): string | null {
  return COUNTRY_TO_CURRENCY[countryCode.toUpperCase()] || null;
}

/**
 * Get currency from browser locale (e.g., "en-US" -> "USD")
 */
export function getCurrencyFromLocale(locale: string): string | null {
  // Extract country code from locale (e.g., "en-US" -> "US")
  const parts = locale.split('-');
  if (parts.length < 2) return null;

  const countryCode = parts[1].toUpperCase();
  return getCurrencyFromCountry(countryCode);
}
