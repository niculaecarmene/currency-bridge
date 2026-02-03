import { describe, it, expect } from 'vitest';
import { isCrypto, isFiat } from '../currency-utils';

describe('currency-utils', () => {
  describe('isCrypto', () => {
    it('should return true for cryptocurrency codes', () => {
      expect(isCrypto('BTC')).toBe(true);
      expect(isCrypto('ETH')).toBe(true);
      expect(isCrypto('DOGE')).toBe(true);
    });

    it('should return false for fiat currency codes', () => {
      expect(isCrypto('USD')).toBe(false);
      expect(isCrypto('EUR')).toBe(false);
      expect(isCrypto('GBP')).toBe(false);
    });

    it('should return false for unknown codes', () => {
      expect(isCrypto('XXX')).toBe(false);
    });
  });

  describe('isFiat', () => {
    it('should return true for fiat currency codes', () => {
      expect(isFiat('USD')).toBe(true);
      expect(isFiat('EUR')).toBe(true);
      expect(isFiat('RON')).toBe(true);
    });

    it('should return false for cryptocurrency codes', () => {
      expect(isFiat('BTC')).toBe(false);
      expect(isFiat('ETH')).toBe(false);
    });

    it('should return true for unknown codes (not crypto = fiat)', () => {
      expect(isFiat('XXX')).toBe(true);
    });
  });
});
