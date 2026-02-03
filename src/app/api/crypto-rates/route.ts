import { NextRequest, NextResponse } from 'next/server';

/**
 * Cryptocurrency rates API endpoint
 * Fetches crypto prices from CoinGecko API
 */

// Map our crypto codes to CoinGecko IDs
const CRYPTO_ID_MAP: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  USDT: 'tether',
  BNB: 'binancecoin',
  XRP: 'ripple',
  ADA: 'cardano',
  DOGE: 'dogecoin',
  SOL: 'solana',
  TRX: 'tron',
  DOT: 'polkadot',
  MATIC: 'matic-network',
  LTC: 'litecoin',
  SHIB: 'shiba-inu',
  AVAX: 'avalanche-2',
  UNI: 'uniswap',
  LINK: 'chainlink',
  XLM: 'stellar',
  ATOM: 'cosmos',
  XMR: 'monero',
  ETC: 'ethereum-classic',
};

// Map currency codes to CoinGecko currency IDs (lowercase)
// Includes all 40 supported fiat currencies
const FIAT_CURRENCY_MAP: Record<string, string> = {
  USD: 'usd',
  EUR: 'eur',
  GBP: 'gbp',
  JPY: 'jpy',
  CHF: 'chf',
  CAD: 'cad',
  AUD: 'aud',
  CNY: 'cny',
  INR: 'inr',
  RON: 'ron',
  BGN: 'bgn',
  HUF: 'huf',
  PLN: 'pln',
  CZK: 'czk',
  SEK: 'sek',
  NOK: 'nok',
  DKK: 'dkk',
  HRK: 'hrk',
  RUB: 'rub',
  TRY: 'try',
  BRL: 'brl',
  MXN: 'mxn',
  ZAR: 'zar',
  SGD: 'sgd',
  HKD: 'hkd',
  KRW: 'krw',
  NZD: 'nzd',
  THB: 'thb',
  MYR: 'myr',
  IDR: 'idr',
  PHP: 'php',
  AED: 'aed',
  SAR: 'sar',
  ILS: 'ils',
  ARS: 'ars',
  CLP: 'clp',
  COP: 'cop',
  EGP: 'egp',
  PKR: 'pkr',
  VND: 'vnd',
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const vsCurrency = searchParams.get('vs_currency') || 'usd';

    // Get lowercase version for CoinGecko
    const vsCurrencyLower = FIAT_CURRENCY_MAP[vsCurrency.toUpperCase()] || vsCurrency.toLowerCase();

    // Get all crypto IDs
    const cryptoIds = Object.values(CRYPTO_ID_MAP).join(',');

    // Fetch from CoinGecko
    const apiUrl = `https://api.coingecko.com/api/v3/simple/price?ids=${cryptoIds}&vs_currencies=${vsCurrencyLower}`;

    const response = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/json',
      },
      // Cache for 5 minutes (crypto is more volatile)
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      throw new Error(`CoinGecko API returned ${response.status}`);
    }

    const data = await response.json();

    // Transform to our format (crypto code -> rate)
    // Note: We store the price (not inverted) because our conversion logic handles it
    const rates: Record<string, number> = {};

    Object.entries(CRYPTO_ID_MAP).forEach(([code, id]) => {
      const priceData = data[id];
      if (priceData && priceData[vsCurrencyLower]) {
        // Store the price of 1 crypto unit in fiat
        // e.g., BTC: 78000 means 1 BTC = 78000 USD
        rates[code] = priceData[vsCurrencyLower];
      }
    });

    return NextResponse.json({
      base: vsCurrency.toUpperCase(),
      rates,
      lastUpdated: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Crypto rates API error:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch cryptocurrency rates',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
