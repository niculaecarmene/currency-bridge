'use client';

import { useState, useEffect } from 'react';
import AmountInput from '@/components/ui/AmountInput';
import CurrencySelector from '@/components/ui/CurrencySelector';
import SwapButton from '@/components/ui/SwapButton';
import { CURRENCIES } from '@/lib/constants/currencies';
import { CRYPTOCURRENCIES } from '@/lib/constants/cryptocurrencies';
import { detectUserCurrency } from '@/lib/geolocation/detector';
import { fetchExchangeRates, convertCurrency, formatAmount } from '@/lib/api/rates-client';
import { ExchangeRates } from '@/types/currency';

const STORAGE_KEYS = {
  CURRENCY_A: 'currencyBridge_currencyA',
  CURRENCY_B: 'currencyBridge_currencyB',
  CRYPTO: 'currencyBridge_crypto',
};

export default function ConverterCard() {
  // Loading state
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingRates, setIsLoadingRates] = useState<boolean>(false);

  // Amount state
  const [amountA, setAmountA] = useState<string>('100');
  const [amountB, setAmountB] = useState<string>('');
  const [amountCrypto, setAmountCrypto] = useState<string>('');

  // Currency selection state
  const [currencyA, setCurrencyA] = useState<string>('EUR');
  const [currencyB, setCurrencyB] = useState<string>('RON');
  const [crypto, setCrypto] = useState<string>('BTC');

  // Exchange rates state
  const [rates, setRates] = useState<ExchangeRates | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Track which field was last edited to avoid circular updates
  const [lastEditedField, setLastEditedField] = useState<'a' | 'b' | 'crypto'>('a');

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
  // Also set lastEditedField so the amount stays the same when currency changes
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(STORAGE_KEYS.CURRENCY_A, currencyA);
      // When currencyA changes, mark it as last edited to keep its amount
      if (amountA) {
        setLastEditedField('a');
      }
    }
  }, [currencyA, isLoading, amountA]);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(STORAGE_KEYS.CURRENCY_B, currencyB);
      // When currencyB changes, mark it as last edited to keep its amount
      if (amountB) {
        setLastEditedField('b');
      }
    }
  }, [currencyB, isLoading, amountB]);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(STORAGE_KEYS.CRYPTO, crypto);
      // When crypto changes, mark it as last edited to keep its amount
      if (amountCrypto) {
        setLastEditedField('crypto');
      }
    }
  }, [crypto, isLoading, amountCrypto]);

  // Fetch exchange rates when currencies change
  useEffect(() => {
    if (isLoading) return;

    const loadRates = async () => {
      setIsLoadingRates(true);
      setError(null);

      try {
        // Fetch rates with currencyA as base
        const fetchedRates = await fetchExchangeRates(currencyA);
        setRates(fetchedRates);
        setLastUpdated(new Date());

        console.log('Recalculating after rate fetch:', {
          lastEditedField,
          amountA,
          amountB,
          amountCrypto,
          currencyA,
          currencyB,
          crypto
        });

        // Recalculate conversions with new rates based on last edited field
        // Priority: use the most recent fiat amount as source of truth
        if (lastEditedField === 'a' && amountA) {
          const numA = parseFloat(amountA);
          if (!isNaN(numA) && numA > 0) {
            const convertedB = convertCurrency(numA, currencyA, currencyB, fetchedRates);
            const convertedCrypto = convertCurrency(numA, currencyA, crypto, fetchedRates);
            setAmountB(formatAmount(convertedB, false));
            setAmountCrypto(formatAmount(convertedCrypto, true));
          }
        } else if (lastEditedField === 'b' && amountB) {
          const numB = parseFloat(amountB);
          if (!isNaN(numB) && numB > 0) {
            const convertedA = convertCurrency(numB, currencyB, currencyA, fetchedRates);
            const convertedCrypto = convertCurrency(numB, currencyB, crypto, fetchedRates);
            setAmountA(formatAmount(convertedA, false));
            setAmountCrypto(formatAmount(convertedCrypto, true));
          }
        } else if (lastEditedField === 'crypto' && amountCrypto) {
          const numCrypto = parseFloat(amountCrypto);
          if (!isNaN(numCrypto) && numCrypto > 0) {
            const convertedA = convertCurrency(numCrypto, crypto, currencyA, fetchedRates);
            const convertedB = convertCurrency(numCrypto, crypto, currencyB, fetchedRates);
            setAmountA(formatAmount(convertedA, false));
            setAmountB(formatAmount(convertedB, false));
          }
        } else if (amountA) {
          // Fallback: if no field was edited yet, use amountA as default
          const numA = parseFloat(amountA);
          if (!isNaN(numA) && numA > 0) {
            const convertedB = convertCurrency(numA, currencyA, currencyB, fetchedRates);
            const convertedCrypto = convertCurrency(numA, currencyA, crypto, fetchedRates);
            setAmountB(formatAmount(convertedB, false));
            setAmountCrypto(formatAmount(convertedCrypto, true));
          }
        }
      } catch (err) {
        console.error('Failed to fetch rates:', err);
        setError('Failed to load exchange rates. Using cached data if available.');
      } finally {
        setIsLoadingRates(false);
      }
    };

    loadRates();
  }, [currencyA, currencyB, crypto, isLoading]);

  // Real-time conversion when amounts change
  useEffect(() => {
    if (!rates || isLoadingRates) return;

    // Only convert if amountA has a value and this was the last edited field
    if (lastEditedField !== 'a') return;

    const numA = parseFloat(amountA);
    if (isNaN(numA) || numA <= 0) {
      setAmountB('');
      setAmountCrypto('');
      return;
    }

    try {
      const convertedB = convertCurrency(numA, currencyA, currencyB, rates);
      const convertedCrypto = convertCurrency(numA, currencyA, crypto, rates);

      setAmountB(formatAmount(convertedB, false));
      setAmountCrypto(formatAmount(convertedCrypto, true));
    } catch (err) {
      console.error('Conversion error (A):', err);
      setError('Conversion failed. Please try again.');
    }
  }, [amountA, rates, lastEditedField, currencyA, currencyB, crypto, isLoadingRates]);

  useEffect(() => {
    if (!rates || isLoadingRates) return;

    // Only convert if amountB has a value and this was the last edited field
    if (lastEditedField !== 'b') return;

    const numB = parseFloat(amountB);
    if (isNaN(numB) || numB <= 0) {
      setAmountA('');
      setAmountCrypto('');
      return;
    }

    try {
      const convertedA = convertCurrency(numB, currencyB, currencyA, rates);
      const convertedCrypto = convertCurrency(numB, currencyB, crypto, rates);

      setAmountA(formatAmount(convertedA, false));
      setAmountCrypto(formatAmount(convertedCrypto, true));
    } catch (err) {
      console.error('Conversion error (B):', err);
      setError('Conversion failed. Please try again.');
    }
  }, [amountB, rates, lastEditedField, currencyA, currencyB, crypto, isLoadingRates]);

  useEffect(() => {
    if (!rates || isLoadingRates) return;

    // Only convert if amountCrypto has a value and this was the last edited field
    if (lastEditedField !== 'crypto') return;

    const numCrypto = parseFloat(amountCrypto);
    if (isNaN(numCrypto) || numCrypto <= 0) {
      setAmountA('');
      setAmountB('');
      return;
    }

    try {
      const convertedA = convertCurrency(numCrypto, crypto, currencyA, rates);
      const convertedB = convertCurrency(numCrypto, crypto, currencyB, rates);

      setAmountA(formatAmount(convertedA, false));
      setAmountB(formatAmount(convertedB, false));
    } catch (err) {
      console.error('Conversion error (Crypto):', err);
      setError('Conversion failed. Please try again.');
    }
  }, [amountCrypto, rates, lastEditedField, currencyA, currencyB, crypto, isLoadingRates]);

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
    setLastEditedField('a');
    setAmountA(value);
  };

  const handleAmountBChange = (value: string) => {
    setLastEditedField('b');
    setAmountB(value);
  };

  const handleAmountCryptoChange = (value: string) => {
    setLastEditedField('crypto');
    setAmountCrypto(value);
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

        {/* Error Message */}
        {error && (
          <div className="text-center text-xs text-orange-600 bg-orange-50 py-2 px-3 rounded">
            {error}
          </div>
        )}

        {/* Last Updated */}
        <div className="text-center text-xs text-gray-500 pt-2">
          {isLoadingRates ? (
            <span>Updating rates...</span>
          ) : lastUpdated ? (
            <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
          ) : (
            <span>Last updated: --</span>
          )}
        </div>
          </>
        )}
      </div>
    </div>
  );
}
