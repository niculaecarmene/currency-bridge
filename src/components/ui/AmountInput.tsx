'use client';

import { ChangeEvent } from 'react';

interface AmountInputProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  id: string;
  placeholder?: string;
  disabled?: boolean;
}

export default function AmountInput({
  value,
  onChange,
  label,
  id,
  placeholder = '0.00',
  disabled = false,
}: AmountInputProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    // Allow empty string
    if (inputValue === '') {
      onChange('');
      return;
    }

    // Allow only numbers and one decimal point
    const regex = /^\d*\.?\d*$/;
    if (regex.test(inputValue)) {
      onChange(inputValue);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        type="text"
        inputMode="decimal"
        id={id}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full px-4 py-3 text-lg font-semibold text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-all"
        aria-label={label}
      />
    </div>
  );
}
