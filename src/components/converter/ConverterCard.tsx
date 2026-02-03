'use client';

import { useState } from 'react';
import AmountInput from '@/components/ui/AmountInput';
import CurrencySelector from '@/components/ui/CurrencySelector';
import SwapButton from '@/components/ui/SwapButton';
import { CURRENCIES } from '@/lib/constants/currencies';
import { CRYPTOCURRENCIES } from '@/lib/constants/cryptocurrencies';

export default function ConverterCard() {
  // Amount state
  const [amountA, setAmountA] = useState<string>('100');
  const [amountB, setAmountB] = useState<string>('495');
  const [amountCrypto, setAmountCrypto] = useState<string>('0.0017');

  // Currency selection state
  const [currencyA, setCurrencyA] = useState<string>('EUR');
  const [currencyB, setCurrencyB] = useState<string>('RON');
  const [crypto, setCrypto] = useState<string>('BTC');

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
      </div>
    </div>
  );
}
