'use client';

interface CurrencyDisplayProps {
  code: string;
  flag?: string;
  symbol?: string;
  type: 'fiat' | 'crypto';
}

export default function CurrencyDisplay({
  code,
  flag,
  symbol,
  type,
}: CurrencyDisplayProps) {
  return (
    <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg min-w-[120px]">
      {type === 'fiat' && flag && (
        <span className="text-2xl" role="img" aria-label={`${code} flag`}>
          {flag}
        </span>
      )}
      {type === 'crypto' && symbol && (
        <span className="text-xl font-bold text-gray-600">{symbol}</span>
      )}
      <span className="text-sm font-semibold text-gray-900">{code}</span>
    </div>
  );
}
