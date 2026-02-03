'use client';

import { useState } from 'react';
import AmountInput from '@/components/ui/AmountInput';
import CurrencyDisplay from '@/components/ui/CurrencyDisplay';
import SwapButton from '@/components/ui/SwapButton';

export default function ConverterCard() {
  // Temporary state for Step 2 - will be enhanced in later steps
  const [amountA, setAmountA] = useState<string>('100');
  const [amountB, setAmountB] = useState<string>('495');
  const [amountCrypto, setAmountCrypto] = useState<string>('0.0017');

  // Placeholder values - will be dynamic in Step 3
  const currencyA = { code: 'EUR', flag: '🇪🇺', type: 'fiat' as const };
  const currencyB = { code: 'RON', flag: '🇷🇴', type: 'fiat' as const };
  const crypto = { code: 'BTC', symbol: '₿', type: 'crypto' as const };

  const handleSwap = () => {
    // Swap logic will be implemented in later steps
    console.log('Swap currencies');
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
        <div className="space-y-2">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <AmountInput
                id="amount-a"
                label="Amount"
                value={amountA}
                onChange={handleAmountAChange}
                placeholder="0.00"
              />
            </div>
            <CurrencyDisplay
              code={currencyA.code}
              flag={currencyA.flag}
              type={currencyA.type}
            />
          </div>
        </div>

        {/* Swap Button */}
        <div className="flex justify-center -my-3">
          <SwapButton onClick={handleSwap} />
        </div>

        {/* Currency B */}
        <div className="space-y-2">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <AmountInput
                id="amount-b"
                label="Amount"
                value={amountB}
                onChange={handleAmountBChange}
                placeholder="0.00"
              />
            </div>
            <CurrencyDisplay
              code={currencyB.code}
              flag={currencyB.flag}
              type={currencyB.type}
            />
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200"></div>

        {/* Crypto */}
        <div className="space-y-2">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <AmountInput
                id="amount-crypto"
                label="Crypto Amount"
                value={amountCrypto}
                onChange={handleAmountCryptoChange}
                placeholder="0.00000000"
              />
            </div>
            <CurrencyDisplay
              code={crypto.code}
              symbol={crypto.symbol}
              type={crypto.type}
            />
          </div>
        </div>

        {/* Last Updated */}
        <div className="text-center text-xs text-gray-500 pt-2">
          Last updated: --
        </div>
      </div>
    </div>
  );
}
