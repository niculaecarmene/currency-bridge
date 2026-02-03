'use client';

import { useState, useEffect } from 'react';
import AmountInput from '@/components/ui/AmountInput';
import CurrencySelector from '@/components/ui/CurrencySelector';
import SwapButton from '@/components/ui/SwapButton';
import { CURRENCIES } from '@/lib/constants/currencies';
import { CRYPTOCURRENCIES } from '@/lib/constants/cryptocurrencies';
import { detectUserCurrency } from '@/lib/geolocation/detector';

const STORAGE_KEYS = {
  CURRENCY_A: 'currencyBridge_currencyA',
  CURRENCY_B: 'currencyBridge_currencyB',
  CRYPTO: 'currencyBridge_crypto',
};

export default function ConverterCard() {
  // Loading state
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Amount state
  const [amountA, setAmountA] = useState<string>('100');
  const [amountB, setAmountB] = useState<string>('495');
  const [amountCrypto, setAmountCrypto] = useState<string>('0.0017');

  // Currency selection state
  const [currencyA, setCurrencyA] = useState<string>('EUR');
  const [currencyB, setCurrencyB] = useState<string>('RON');
  const [crypto, setCrypto] = useState<string>('BTC');

  // Detect user's currency on mount
  useEffect(() => {
    const initializeCurrencies = async () => {
      try {
        // Check localStorage for cached preferences
        const cachedCurrencyA = localStorage.getItem(STORAGE_KEYS.CURRENCY_A);
        const cachedCurrencyB = localStorage.getItem(STORAGE_KEYS.CURRENCY_B);
        const cachedCrypto = localStorage.getItem(STORAGE_KEYS.CRYPTO);

        if (cachedCurrencyA && cachedCurrencyB && cachedCrypto) {
          // Use cached preferences
          setCurrencyA(cachedCurrencyA);
          setCurrencyB(cachedCurrencyB);
          setCrypto(cachedCrypto);
        } else {
          // Detect currency from location
          const detected = await detectUserCurrency();
          setCurrencyA(detected.currencyA);
          setCurrencyB(detected.currencyB);
          setCrypto(detected.crypto);

          // Save to localStorage
          localStorage.setItem(STORAGE_KEYS.CURRENCY_A, detected.currencyA);
          localStorage.setItem(STORAGE_KEYS.CURRENCY_B, detected.currencyB);
          localStorage.setItem(STORAGE_KEYS.CRYPTO, detected.crypto);
        }
      } catch (error) {
        console.error('Failed to initialize currencies:', error);
        // Fallback to defaults already set in state
      } finally {
        setIsLoading(false);
      }
    };

    initializeCurrencies();
  }, []);

  // Save currency selections to localStorage when they change
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(STORAGE_KEYS.CURRENCY_A, currencyA);
    }
  }, [currencyA, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(STORAGE_KEYS.CURRENCY_B, currencyB);
    }
  }, [currencyB, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(STORAGE_KEYS.CRYPTO, crypto);
    }
  }, [crypto, isLoading]);

  const handleSwap = () => {
    // Swap Currency A and Currency B
    const tempCurrency = currencyA;
    const tempAmount = amountA;

    setCurrencyA(currencyB);
    setCurrencyB(tempCurrency);
    setAmountA(amountB);
    setAmountB(tempAmount);
  };

  const handleAmountAChange = (value: string) => {
    setAmountA(value);
    // Conversion logic will be added in later steps
  };

  const handleAmountBChange = (value: string) => {
    setAmountB(value);
    // Conversion logic will be added in later steps
  };

  const handleAmountCryptoChange = (value: string) => {
    setAmountCrypto(value);
    // Conversion logic will be added in later steps
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Currency Bridge</h1>
          <p className="text-sm text-gray-600 mt-1">
            Convert between currencies and crypto
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-4">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="text-sm text-gray-600 mt-2">Detecting your location...</p>
          </div>
        )}

        {/* Main Content */}
        {!isLoading && (
          <>

        {/* Currency A */}
        <div className="space-y-3">
          <AmountInput
            id="amount-a"
            label="Amount"
            value={amountA}
            onChange={handleAmountAChange}
            placeholder="0.00"
          />
          <CurrencySelector
            id="currency-a"
            label="Currency"
            currencies={CURRENCIES}
            selected={currencyA}
            onChange={setCurrencyA}
          />
        </div>

        {/* Swap Button */}
        <div className="flex justify-center -my-3">
          <SwapButton onClick={handleSwap} />
        </div>

        {/* Currency B */}
        <div className="space-y-3">
          <AmountInput
            id="amount-b"
            label="Amount"
            value={amountB}
            onChange={handleAmountBChange}
            placeholder="0.00"
          />
          <CurrencySelector
            id="currency-b"
            label="Currency"
            currencies={CURRENCIES}
            selected={currencyB}
            onChange={setCurrencyB}
          />
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200"></div>

        {/* Crypto */}
        <div className="space-y-3">
          <AmountInput
            id="amount-crypto"
            label="Crypto Amount"
            value={amountCrypto}
            onChange={handleAmountCryptoChange}
            placeholder="0.00000000"
          />
          <CurrencySelector
            id="crypto"
            label="Cryptocurrency"
            currencies={CRYPTOCURRENCIES}
            selected={crypto}
            onChange={setCrypto}
          />
        </div>

        {/* Last Updated */}
        <div className="text-center text-xs text-gray-500 pt-2">
          Last updated: --
        </div>
          </>
        )}
      </div>
    </div>
  );
}
