'use client';

import { Currency } from '@/types/currency';

interface CurrencySelectorProps {
  currencies: Currency[];
  selected: string;
  onChange: (code: string) => void;
  label: string;
  id: string;
  disabled?: boolean;
}

export default function CurrencySelector({
  currencies,
  selected,
  onChange,
  label,
  id,
  disabled = false,
}: CurrencySelectorProps) {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(e.target.value);
  };

  const selectedCurrency = currencies.find((c) => c.code === selected);

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          name={id}
          value={selected}
          onChange={handleChange}
          disabled={disabled}
          className="w-full px-4 py-3 pr-10 text-base font-semibold text-gray-900 bg-white border border-gray-300 rounded-lg appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-all hover:border-gray-400 disabled:hover:border-gray-300"
          aria-label={`${label}: ${selectedCurrency?.name || selected}`}
        >
          {currencies.map((currency) => (
            <option key={currency.code} value={currency.code}>
              {currency.flag || currency.symbol} {currency.code} - {currency.name}
            </option>
          ))}
        </select>

        {/* Custom dropdown arrow */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          <svg
            className="w-5 h-5 text-gray-500"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </div>

        {/* Display selected currency/crypto with icon */}
        {selectedCurrency && (
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <span className="text-xl" role="img" aria-label={`${selectedCurrency.code} icon`}>
              {selectedCurrency.type === 'fiat' ? selectedCurrency.flag : selectedCurrency.symbol}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
