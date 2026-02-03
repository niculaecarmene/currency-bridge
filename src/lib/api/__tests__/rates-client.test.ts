import { describe, it, expect } from 'vitest';
import { getExchangeRate, convertCurrency, formatAmount } from '../rates-client';
import { ExchangeRates } from '@/types/currency';

describe('rates-client', () => {
  const mockRates: ExchangeRates = {
    base: 'USD',
    date: '2026-02-03',
    rates: {
      USD: 1,
      EUR: 0.85,
      GBP: 0.73,
      RON: 4.31,
      BTC: 78000,
      ETH: 2280,
    },
    lastUpdated: new Date('2026-02-03'),
  };

  describe('getExchangeRate', () => {
    it('should return 1 for same currency', () => {
      const rate = getExchangeRate(mockRates, 'USD', 'USD');
      expect(rate).toBe(1);
    });

    it('should convert from base to target fiat', () => {
      const rate = getExchangeRate(mockRates, 'USD', 'EUR');
      expect(rate).toBe(0.85);
    });

    it('should convert from target to base fiat', () => {
      const rate = getExchangeRate(mockRates, 'EUR', 'USD');
      expect(rate).toBeCloseTo(1 / 0.85, 5);
    });

    it('should convert between two non-base fiats', () => {
      const rate = getExchangeRate(mockRates, 'EUR', 'GBP');
      // EUR -> USD -> GBP: (1/0.85) * 0.73
      expect(rate).toBeCloseTo(0.73 / 0.85, 5);
    });

    it('should convert from fiat to crypto', () => {
      const rate = getExchangeRate(mockRates, 'USD', 'BTC');
      // 1 USD / 78000 BTC price = 0.0000128 BTC
      expect(rate).toBeCloseTo(1 / 78000, 8);
    });

    it('should convert from crypto to fiat', () => {
      const rate = getExchangeRate(mockRates, 'BTC', 'USD');
      // 1 BTC * 78000 = 78000 USD
      expect(rate).toBe(78000);
    });

    it('should convert between two cryptos', () => {
      const rate = getExchangeRate(mockRates, 'BTC', 'ETH');
      // BTC price / ETH price = 78000 / 2280
      expect(rate).toBeCloseTo(78000 / 2280, 5);
    });

    it('should return 0 for missing currency', () => {
      const rate = getExchangeRate(mockRates, 'USD', 'XXX');
      expect(rate).toBe(0);
    });
  });

  describe('convertCurrency', () => {
    it('should convert amount correctly', () => {
      const result = convertCurrency(100, 'USD', 'EUR', mockRates);
      expect(result).toBe(85); // 100 * 0.85
    });

    it('should return same amount for same currency', () => {
      const result = convertCurrency(100, 'USD', 'USD', mockRates);
      expect(result).toBe(100);
    });

    it('should convert fiat to crypto', () => {
      const result = convertCurrency(78000, 'USD', 'BTC', mockRates);
      expect(result).toBeCloseTo(1, 5);
    });

    it('should convert crypto to fiat', () => {
      const result = convertCurrency(1, 'BTC', 'USD', mockRates);
      expect(result).toBe(78000);
    });
  });

  describe('formatAmount', () => {
    it('should format fiat with 2 decimals', () => {
      const result = formatAmount(123.456, false);
      expect(result).toBe('123.46');
    });

    it('should format crypto with up to 8 decimals, removing trailing zeros', () => {
      const result = formatAmount(0.00123000, true);
      expect(result).toBe('0.00123');
    });

    it('should format whole crypto numbers without decimals', () => {
      const result = formatAmount(1.0, true);
      expect(result).toBe('1');
    });

    it('should format very small crypto amounts', () => {
      const result = formatAmount(0.00000001, true);
      expect(result).toBe('0.00000001');
    });
  });
});
