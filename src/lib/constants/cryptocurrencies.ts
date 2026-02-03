/**
 * Supported cryptocurrencies with symbols
 */

import { Currency } from '@/types/currency';

export const CRYPTOCURRENCIES: Currency[] = [
  { code: 'BTC', name: 'Bitcoin', symbol: '₿', type: 'crypto' },
  { code: 'ETH', name: 'Ethereum', symbol: 'Ξ', type: 'crypto' },
  { code: 'USDT', name: 'Tether', symbol: '₮', type: 'crypto' },
  { code: 'BNB', name: 'Binance Coin', symbol: 'BNB', type: 'crypto' },
  { code: 'XRP', name: 'Ripple', symbol: 'XRP', type: 'crypto' },
  { code: 'ADA', name: 'Cardano', symbol: 'ADA', type: 'crypto' },
  { code: 'DOGE', name: 'Dogecoin', symbol: 'Ð', type: 'crypto' },
  { code: 'SOL', name: 'Solana', symbol: 'SOL', type: 'crypto' },
  { code: 'TRX', name: 'Tron', symbol: 'TRX', type: 'crypto' },
  { code: 'DOT', name: 'Polkadot', symbol: 'DOT', type: 'crypto' },
  { code: 'MATIC', name: 'Polygon', symbol: 'MATIC', type: 'crypto' },
  { code: 'LTC', name: 'Litecoin', symbol: 'Ł', type: 'crypto' },
  { code: 'SHIB', name: 'Shiba Inu', symbol: 'SHIB', type: 'crypto' },
  { code: 'AVAX', name: 'Avalanche', symbol: 'AVAX', type: 'crypto' },
  { code: 'UNI', name: 'Uniswap', symbol: 'UNI', type: 'crypto' },
  { code: 'LINK', name: 'Chainlink', symbol: 'LINK', type: 'crypto' },
  { code: 'XLM', name: 'Stellar', symbol: 'XLM', type: 'crypto' },
  { code: 'ATOM', name: 'Cosmos', symbol: 'ATOM', type: 'crypto' },
  { code: 'XMR', name: 'Monero', symbol: 'XMR', type: 'crypto' },
  { code: 'ETC', name: 'Ethereum Classic', symbol: 'ETC', type: 'crypto' },
];

/**
 * Get cryptocurrency by code
 */
export function getCryptoByCode(code: string): Currency | undefined {
  return CRYPTOCURRENCIES.find((c) => c.code === code);
}

/**
 * Get crypto display name with symbol
 */
export function getCryptoDisplay(code: string): string {
  const crypto = getCryptoByCode(code);
  if (!crypto) return code;
  return `${crypto.symbol} ${crypto.code} - ${crypto.name}`;
}
