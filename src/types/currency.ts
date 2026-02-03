/**
 * Currency and cryptocurrency type definitions
 */

export type CurrencyType = 'fiat' | 'crypto';

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  flag?: string; // Emoji flag for fiat currencies
  type: CurrencyType;
}

export interface ExchangeRates {
  base: string;
  date: string;
  rates: Record<string, number>;
  lastUpdated?: Date;
}

export interface ConversionState {
  currencyA: string;
  currencyB: string;
  crypto: string;
  amountA: string;
  amountB: string;
  amountCrypto: string;
  rates: ExchangeRates | null;
  isLoading: boolean;
  error: string | null;
}
