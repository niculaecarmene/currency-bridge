# Architecture Documentation

## Table of Contents
1. [System Overview](#system-overview)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Component Architecture](#component-architecture)
5. [Data Flow](#data-flow)
6. [API Integration](#api-integration)
7. [Caching Strategy](#caching-strategy)
8. [State Management](#state-management)
9. [Conversion Logic](#conversion-logic)
10. [Design Decisions](#design-decisions)

---

## System Overview

**Currency Bridge** is a single-page web application that provides real-time currency conversion between two fiat currencies and one cryptocurrency. The application is built with a mobile-first approach, emphasizing simplicity, performance, and user experience.

### Key Features
- Three-way real-time conversion (Fiat A ↔ Fiat B ↔ Crypto)
- Support for 40 fiat currencies and 20 cryptocurrencies
- Automatic geolocation-based currency detection
- Intelligent caching to minimize API calls
- User preference persistence via localStorage
- Manual rate refresh capability
- Fully accessible and responsive design

### Architecture Philosophy
- **Simplicity First**: Single-page application with minimal complexity
- **Performance**: Aggressive caching and optimized bundle size
- **Mobile-First**: Designed for travelers on mobile devices
- **Zero Authentication**: Public utility tool with no login required
- **Offline Resilient**: Works with cached data when offline

---

## Technology Stack

### Frontend Framework
**Next.js 15.5** with **React 19**
- Server-side rendering for fast initial load
- App Router for file-based routing
- Built-in API routes for backend logic
- Automatic code splitting and optimization

### Language
**TypeScript 5.7**
- Type safety across the entire codebase
- Enhanced developer experience with IntelliSense
- Reduced runtime errors

### Styling
**Tailwind CSS 3.4**
- Utility-first CSS framework
- Mobile-first responsive design
- Minimal bundle size with PurgeCSS
- Custom animations and transitions

### Testing
**Vitest 2.1** with **React Testing Library**
- Fast unit test execution
- Component testing with jsdom
- 27 passing tests with high coverage

### Build & Development
- **Node.js**: Runtime environment
- **npm**: Package manager
- **ESLint**: Code linting
- **PostCSS**: CSS processing

---

## Project Structure

```
currency-bridge/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── api/                      # Server-side API routes
│   │   │   ├── rates/               # Fiat exchange rates
│   │   │   │   └── route.ts         # GET /api/rates?base=USD
│   │   │   ├── crypto-rates/        # Cryptocurrency rates
│   │   │   │   └── route.ts         # GET /api/crypto-rates?vs_currency=USD
│   │   │   └── geolocation/         # IP-based location detection
│   │   │       └── route.ts         # GET /api/geolocation
│   │   ├── layout.tsx               # Root layout with metadata
│   │   ├── page.tsx                 # Main page (converter)
│   │   └── globals.css              # Global styles & animations
│   │
│   ├── components/
│   │   ├── converter/
│   │   │   └── ConverterCard.tsx    # Main converter component
│   │   └── ui/
│   │       ├── AmountInput.tsx      # Numeric input field
│   │       ├── CurrencySelector.tsx # Dropdown for currency selection
│   │       └── SwapButton.tsx       # Swap currencies button
│   │
│   ├── lib/
│   │   ├── api/
│   │   │   ├── rates-client.ts      # Exchange rate fetching & conversion
│   │   │   └── __tests__/           # API logic tests
│   │   ├── cache/
│   │   │   ├── rates-cache.ts       # localStorage caching utilities
│   │   │   └── __tests__/           # Cache tests
│   │   ├── constants/
│   │   │   ├── currencies.ts        # 40 fiat currencies with flags
│   │   │   └── cryptocurrencies.ts  # 20 cryptocurrencies with symbols
│   │   ├── geolocation/
│   │   │   └── detector.ts          # Multi-layer currency detection
│   │   └── utils/
│   │       ├── currency-utils.ts    # isCrypto/isFiat helpers
│   │       └── __tests__/           # Utility tests
│   │
│   └── types/
│       └── currency.ts               # TypeScript type definitions
│
├── public/                           # Static assets
├── CLAUDE.md                         # Development instructions
├── ARCHITECTURE.md                   # This file
├── README.md                         # Project documentation
├── package.json                      # Dependencies & scripts
├── tsconfig.json                     # TypeScript configuration
├── tailwind.config.ts                # Tailwind CSS configuration
├── vitest.config.ts                  # Vitest test configuration
└── next.config.ts                    # Next.js configuration
```

---

## Component Architecture

### Component Hierarchy

```
App Layout (layout.tsx)
└── Main Page (page.tsx)
    └── ConverterCard
        ├── Header (title & description)
        ├── Currency A Section
        │   ├── AmountInput
        │   └── CurrencySelector
        ├── SwapButton
        ├── Currency B Section
        │   ├── AmountInput
        │   └── CurrencySelector
        ├── Divider
        ├── Crypto Section
        │   ├── AmountInput
        │   └── CurrencySelector
        ├── Error Display
        └── Footer (last updated & refresh button)
```

### Component Responsibilities

#### **ConverterCard** (`components/converter/ConverterCard.tsx`)
The main orchestrator component that manages:
- State management for all three amounts and currency selections
- Real-time conversion logic
- API rate fetching
- Caching integration
- User preference persistence
- Error handling
- Loading states

**Key State:**
```typescript
// Amount state
const [amountA, setAmountA] = useState<string>('100');
const [amountB, setAmountB] = useState<string>('');
const [amountCrypto, setAmountCrypto] = useState<string>('');

// Currency selection
const [currencyA, setCurrencyA] = useState<string>('EUR');
const [currencyB, setCurrencyB] = useState<string>('RON');
const [crypto, setCrypto] = useState<string>('BTC');

// Exchange rates
const [rates, setRates] = useState<ExchangeRates | null>(null);

// Track last edited field (prevents circular updates)
const [lastEditedField, setLastEditedField] = useState<'a' | 'b' | 'crypto'>('a');
```

#### **AmountInput** (`components/ui/AmountInput.tsx`)
Controlled numeric input component with:
- Decimal number validation
- Accessibility labels
- Focus states
- Error prevention

#### **CurrencySelector** (`components/ui/CurrencySelector.tsx`)
Dropdown selector component featuring:
- Flag emoji display for fiat currencies
- Crypto symbol display
- Keyboard navigation
- ARIA labels for accessibility

#### **SwapButton** (`components/ui/SwapButton.tsx`)
Animated button to swap Currency A ↔ Currency B with:
- Rotation animation
- Hover effects
- Click handling

---

## Data Flow

### 1. Initial Load Sequence

```
User opens app
    ↓
Check localStorage for cached preferences
    ↓
├─ Found → Load cached currencies (A, B, Crypto)
└─ Not Found → Detect user location
                ↓
                ├─ IP Geolocation (ip-api.com)
                ├─ Fallback: Browser locale (navigator.language)
                └─ Final fallback: EUR
    ↓
Fetch exchange rates for Currency A
    ↓
├─ Check localStorage cache (1 hour TTL)
│   ├─ Valid cache → Use cached rates
│   └─ Expired/Missing → Fetch from API
└─ Save rates to localStorage
    ↓
Calculate initial conversions
    ↓
Render converter with populated values
```

### 2. User Input Flow

```
User types in Amount A
    ↓
setAmountA(value)
setLastEditedField('a')
    ↓
useEffect triggered (depends on amountA, lastEditedField)
    ↓
if (lastEditedField === 'a' && rates exist)
    ↓
    Calculate Amount B = convertCurrency(amountA, currencyA, currencyB, rates)
    Calculate Amount Crypto = convertCurrency(amountA, currencyA, crypto, rates)
    ↓
    Update UI with formatted amounts
```

### 3. Currency Change Flow

```
User changes Currency A from EUR to USD
    ↓
setCurrencyA('USD')
    ↓
useEffect triggered (depends on currencyA)
    ↓
Save preference to localStorage
    ↓
Fetch new rates with 'USD' as base
    ↓
├─ Check cache first
└─ If expired, fetch from API
    ↓
Detect which currency changed (currencyA !== prevCurrencyA)
    ↓
Keep amountA value, recalculate amountB and amountCrypto
    ↓
Update UI
```

### 4. Crypto Currency Change Flow (Option A Behavior)

```
User changes Crypto from BTC to ETH
    ↓
setCrypto('ETH')
    ↓
useEffect triggered (depends on crypto)
    ↓
Detect crypto changed (crypto !== prevCrypto)
    ↓
KEEP amountCrypto the same (Option A)
    ↓
Recalculate fiat amounts based on new crypto:
    ├─ amountA = convertCurrency(amountCrypto, 'ETH', currencyA, rates)
    └─ amountB = convertCurrency(amountCrypto, 'ETH', currencyB, rates)
    ↓
Update UI with new fiat amounts
```

---

## API Integration

### Fiat Exchange Rates API

**Endpoint**: `/api/rates?base=USD`

**Provider**: exchangerate-api.com (free tier)

**Request Flow**:
```typescript
GET /api/rates?base=EUR
    ↓
Next.js API Route (src/app/api/rates/route.ts)
    ↓
Fetch from exchangerate-api.com
    ↓
Cache response (revalidate: 3600s)
    ↓
Return JSON response
```

**Response Format**:
```json
{
  "base": "EUR",
  "date": "2026-02-03",
  "rates": {
    "USD": 1.08,
    "GBP": 0.86,
    "JPY": 156.32,
    "RON": 4.97,
    ...
  },
  "lastUpdated": "2026-02-03T16:53:25.595Z"
}
```

**Server-Side Caching**: 1 hour (3600 seconds)

### Cryptocurrency Rates API

**Endpoint**: `/api/crypto-rates?vs_currency=USD`

**Provider**: CoinGecko API (free tier)

**Request Flow**:
```typescript
GET /api/crypto-rates?vs_currency=GBP
    ↓
Next.js API Route (src/app/api/crypto-rates/route.ts)
    ↓
Map currency to lowercase (GBP → gbp)
    ↓
Map crypto codes to CoinGecko IDs (BTC → bitcoin)
    ↓
Fetch from api.coingecko.com/api/v3/simple/price
    ↓
Cache response (revalidate: 300s)
    ↓
Transform to our format
    ↓
Return JSON response
```

**Response Format**:
```json
{
  "base": "GBP",
  "rates": {
    "BTC": 55745,
    "ETH": 1635.34,
    "USDT": 0.731406,
    "BNB": 564.02,
    ...
  },
  "lastUpdated": "2026-02-03T16:53:25.595Z"
}
```

**Server-Side Caching**: 5 minutes (300 seconds)

**Note**: Crypto rates are more volatile, hence shorter cache duration.

### Geolocation API

**Endpoint**: `/api/geolocation`

**Provider**: ip-api.com (free, no API key required)

**Request Flow**:
```typescript
GET /api/geolocation
    ↓
Next.js API Route (src/app/api/geolocation/route.ts)
    ↓
Detect client IP from request headers
    ↓
Fetch from ip-api.com/json/{ip}
    ↓
Map country to currency code
    ↓
Return detected currencies
```

**Response Format**:
```json
{
  "currencyA": "RON",
  "currencyB": "EUR",
  "crypto": "BTC",
  "country": "Romania",
  "countryCode": "RO"
}
```

**Fallback Chain**:
1. IP-based geolocation (primary)
2. Browser locale (`navigator.language`)
3. Default to EUR + USD + BTC

---

## Caching Strategy

### Multi-Layer Caching Architecture

```
User Request
    ↓
┌─────────────────────────────────────┐
│  Layer 1: Browser localStorage      │
│  TTL: 1 hour                        │
│  Scope: Per base currency           │
└─────────────────────────────────────┘
    ↓ (cache miss or expired)
┌─────────────────────────────────────┐
│  Layer 2: Next.js Server Cache      │
│  TTL: 1h (fiat) / 5min (crypto)    │
│  Scope: Edge/Server-wide            │
└─────────────────────────────────────┘
    ↓ (cache miss or expired)
┌─────────────────────────────────────┐
│  Layer 3: External API              │
│  exchangerate-api.com / CoinGecko   │
└─────────────────────────────────────┘
```

### Client-Side Cache (localStorage)

**Implementation**: `src/lib/cache/rates-cache.ts`

**Key Features**:
- Stores rates per base currency
- TTL: 1 hour (60 * 60 * 1000 ms)
- Automatic expiration checking
- Graceful error handling

**Cache Keys**:
```
currencyBridge_rates_USD
currencyBridge_rates_EUR
currencyBridge_rates_GBP
...
```

**Cache Entry Structure**:
```typescript
interface CachedRates {
  data: ExchangeRates;
  timestamp: number;
}
```

**Operations**:
- `getCachedRates(baseCurrency)`: Retrieve cached rates
- `setCachedRates(baseCurrency, rates)`: Store rates
- `clearCachedRates()`: Clear all rate caches
- `getCacheAge(baseCurrency)`: Get cache age in minutes

### Server-Side Cache

**Implementation**: Next.js fetch `revalidate` option

**Fiat Rates**:
```typescript
fetch(apiUrl, {
  next: { revalidate: 3600 } // 1 hour
})
```

**Crypto Rates**:
```typescript
fetch(apiUrl, {
  next: { revalidate: 300 } // 5 minutes
})
```

**Benefits**:
- Reduces API calls across all users
- Faster response times
- Lower costs (free tier limits)
- Better reliability

### Cache Invalidation

**Manual Refresh**:
Users can click the refresh button to force-fetch fresh rates:

```typescript
const fetchedRates = await fetchExchangeRates(currencyA, true); // force=true
```

**Automatic Expiration**:
- Client cache: Checked on every read
- Server cache: Next.js handles automatically

---

## State Management

### State Architecture

Currency Bridge uses **React Hooks** for state management, avoiding heavy state management libraries for simplicity.

### State Categories

#### 1. **UI State** (Component-local)
```typescript
const [isLoading, setIsLoading] = useState<boolean>(true);
const [isLoadingRates, setIsLoadingRates] = useState<boolean>(false);
const [error, setError] = useState<string | null>(null);
```

#### 2. **Form State** (Component-local)
```typescript
const [amountA, setAmountA] = useState<string>('100');
const [amountB, setAmountB] = useState<string>('');
const [amountCrypto, setAmountCrypto] = useState<string>('');
```

#### 3. **Currency Selection** (Component-local + localStorage)
```typescript
const [currencyA, setCurrencyA] = useState<string>('EUR');
const [currencyB, setCurrencyB] = useState<string>('RON');
const [crypto, setCrypto] = useState<string>('BTC');
```

#### 4. **Exchange Rates** (Component-local)
```typescript
const [rates, setRates] = useState<ExchangeRates | null>(null);
const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
```

#### 5. **Field Tracking** (Prevents circular updates)
```typescript
const [lastEditedField, setLastEditedField] = useState<'a' | 'b' | 'crypto'>('a');
const [prevCurrencyA, setPrevCurrencyA] = useState(currencyA);
const [prevCurrencyB, setPrevCurrencyB] = useState(currencyB);
const [prevCryptoState, setPrevCryptoState] = useState(crypto);
```

### State Persistence

**localStorage Keys**:
```typescript
const STORAGE_KEYS = {
  CURRENCY_A: 'currencyBridge_currencyA',
  CURRENCY_B: 'currencyBridge_currencyB',
  CRYPTO: 'currencyBridge_crypto',
};
```

**Persistence Flow**:
```typescript
// Save to localStorage on change
useEffect(() => {
  if (!isLoading) {
    localStorage.setItem(STORAGE_KEYS.CURRENCY_A, currencyA);
  }
}, [currencyA, isLoading]);
```

**Restoration Flow**:
```typescript
// Load from localStorage on mount
useEffect(() => {
  const cachedCurrencyA = localStorage.getItem(STORAGE_KEYS.CURRENCY_A);
  if (cachedCurrencyA) {
    setCurrencyA(cachedCurrencyA);
  }
}, []);
```

---

## Conversion Logic

### Core Conversion Functions

**Location**: `src/lib/api/rates-client.ts`

### 1. **getExchangeRate()**

Calculates the exchange rate between any two currencies (fiat or crypto).

**Algorithm**:

```typescript
function getExchangeRate(
  rates: ExchangeRates,
  fromCurrency: string,
  toCurrency: string
): number {
  // Same currency
  if (fromCurrency === toCurrency) return 1;

  const fromIsCrypto = isCrypto(fromCurrency);
  const toIsCrypto = isCrypto(toCurrency);

  // CASE 1: Fiat to Fiat
  if (!fromIsCrypto && !toIsCrypto) {
    if (rates.base === fromCurrency) {
      return rates.rates[toCurrency] || 0;
    }
    if (rates.base === toCurrency) {
      return 1 / (rates.rates[fromCurrency] || 0);
    }
    // Cross-rate: EUR → GBP via USD
    const fromRate = rates.rates[fromCurrency];
    const toRate = rates.rates[toCurrency];
    return toRate / fromRate;
  }

  // CASE 2: Fiat to Crypto
  if (!fromIsCrypto && toIsCrypto) {
    const cryptoPrice = rates.rates[toCurrency]; // e.g., BTC: 78000
    if (rates.base === fromCurrency) {
      return 1 / cryptoPrice; // 1 USD / 78000 = 0.0000128 BTC
    }
    const fiatRate = getExchangeRate(rates, fromCurrency, rates.base);
    return fiatRate / cryptoPrice;
  }

  // CASE 3: Crypto to Fiat
  if (fromIsCrypto && !toIsCrypto) {
    const cryptoPrice = rates.rates[fromCurrency]; // e.g., BTC: 78000
    if (rates.base === toCurrency) {
      return cryptoPrice; // 1 BTC = 78000 USD
    }
    const fiatRate = getExchangeRate(rates, rates.base, toCurrency);
    return cryptoPrice * fiatRate;
  }

  // CASE 4: Crypto to Crypto
  if (fromIsCrypto && toIsCrypto) {
    const fromPrice = rates.rates[fromCurrency]; // BTC: 78000
    const toPrice = rates.rates[toCurrency];     // ETH: 2280
    return fromPrice / toPrice; // 78000 / 2280 = 34.21 ETH per BTC
  }

  return 0;
}
```

### 2. **convertCurrency()**

Converts an amount from one currency to another.

```typescript
function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rates: ExchangeRates
): number {
  const rate = getExchangeRate(rates, fromCurrency, toCurrency);
  return amount * rate;
}
```

### 3. **formatAmount()**

Formats amounts based on currency type.

```typescript
function formatAmount(amount: number, isCrypto: boolean): string {
  if (isCrypto) {
    // Crypto: up to 8 decimals, remove trailing zeros
    return amount.toFixed(8).replace(/\.?0+$/, '');
  } else {
    // Fiat: 2 decimals
    return amount.toFixed(2);
  }
}
```

### Conversion Examples

#### Example 1: Fiat to Fiat (EUR → USD)
```
Amount: 100 EUR
Rate: EUR/USD = 1.08
Result: 100 * 1.08 = 108.00 USD
```

#### Example 2: Fiat to Crypto (USD → BTC)
```
Amount: 78000 USD
BTC Price: 78000 USD per BTC
Rate: 1 / 78000 = 0.0000128205
Result: 78000 * 0.0000128205 = 1.00 BTC
```

#### Example 3: Crypto to Fiat (BTC → EUR)
```
Amount: 1 BTC
BTC Price: 78000 USD
EUR Rate: 0.85 USD per EUR
USD Amount: 1 * 78000 = 78000 USD
Result: 78000 / 0.85 = 91764.71 EUR
```

#### Example 4: Crypto to Crypto (BTC → ETH)
```
Amount: 1 BTC
BTC Price: 78000 USD
ETH Price: 2280 USD
Rate: 78000 / 2280 = 34.21
Result: 1 * 34.21 = 34.21 ETH
```

---

## Design Decisions

### 1. **Why Next.js Instead of Plain React?**

**Decision**: Use Next.js 15 with App Router

**Rationale**:
- **SEO**: Server-side rendering for better search engine visibility
- **Performance**: Automatic code splitting and optimization
- **API Routes**: Built-in backend without separate server
- **Caching**: Native support for ISR (Incremental Static Regeneration)
- **Developer Experience**: File-based routing, TypeScript support

**Trade-offs**:
- Slightly larger bundle size than plain React
- More opinionated structure
- Learning curve for App Router (but worth it)

### 2. **Why localStorage Instead of Cookies?**

**Decision**: Use localStorage for caching and preferences

**Rationale**:
- **No Server Round-trips**: Data stays client-side
- **Larger Storage**: 5-10MB vs 4KB for cookies
- **Simplicity**: No cookie parsing or headers needed
- **Privacy**: No data sent to server automatically

**Trade-offs**:
- Not accessible from server-side
- Can be cleared by user
- Requires client-side JavaScript

### 3. **Why Three Separate Amount Fields?**

**Decision**: Maintain separate state for each amount field

**Rationale**:
- **User Control**: Any field can be the "source of truth"
- **Better UX**: User can type in any field naturally
- **Clear Intent**: `lastEditedField` tracks conversion direction
- **Flexibility**: Easy to add more currencies later

**Trade-offs**:
- More complex state management
- Risk of circular updates (mitigated with tracking)
- More useEffect hooks to manage

### 4. **Option A Behavior for Crypto Changes**

**Decision**: When crypto currency changes, keep crypto amount same and recalculate fiat amounts

**Rationale**:
- **User Expectation**: "I want to see what 1 BTC is worth vs 1 ETH"
- **Intuitive**: Changing the crypto type shouldn't change how much crypto you have
- **Consistent**: Matches behavior of most crypto converters

**Implementation**:
```typescript
if (cryptoChanged && amountCrypto) {
  // Keep amountCrypto same, recalculate fiats
  const convertedA = convertCurrency(numCrypto, crypto, currencyA, rates);
  const convertedB = convertCurrency(numCrypto, crypto, currencyB, rates);
  setAmountA(formatAmount(convertedA, false));
  setAmountB(formatAmount(convertedB, false));
}
```

### 5. **Why Two Separate APIs for Fiat and Crypto?**

**Decision**: Use exchangerate-api.com for fiat, CoinGecko for crypto

**Rationale**:
- **Specialization**: Each API excels at its domain
- **Reliability**: Fallback if one API fails
- **Free Tiers**: Both offer generous free tiers
- **Data Quality**: More accurate rates from specialized sources

**Trade-offs**:
- Two API dependencies
- Different rate update frequencies
- Need to merge rates client-side

### 6. **Why 1 Hour Cache for Fiat, 5 Minutes for Crypto?**

**Decision**: Different cache durations based on volatility

**Rationale**:
- **Fiat Stability**: Exchange rates change slowly (1 hour is fine)
- **Crypto Volatility**: Crypto prices change rapidly (5 min is better)
- **API Limits**: Reduces calls to free tier APIs
- **User Experience**: Balance between freshness and performance

**Metrics**:
- Fiat APIs update once per day typically
- Crypto prices can change significantly in minutes
- 5-minute cache is a sweet spot for crypto

### 7. **Why No Redux/Zustand for State Management?**

**Decision**: Use React Hooks only

**Rationale**:
- **Simplicity**: Single component holds all state
- **No Prop Drilling**: ConverterCard is the only complex component
- **Performance**: Re-renders are acceptable for this use case
- **Bundle Size**: Avoid extra dependencies

**When to Reconsider**:
- If adding multiple pages/routes
- If state needs to be shared across distant components
- If implementing complex undo/redo logic

### 8. **Why Emoji Flags Instead of SVG/PNG?**

**Decision**: Use Unicode emoji flags (🇺🇸 🇪🇺 🇬🇧)

**Rationale**:
- **Zero Load Time**: Unicode is already in the system font
- **No Dependencies**: No flag icon library needed
- **Smaller Bundle**: No image assets to load
- **Universal Support**: Works across all modern browsers

**Trade-offs**:
- Inconsistent appearance across platforms
- Some flags may not render on older systems
- Cannot customize flag style

### 9. **Why IP Geolocation Over Browser Geolocation?**

**Decision**: Use IP-based geolocation as primary method

**Rationale**:
- **No Permission**: Browser geolocation requires user consent
- **Faster**: No user prompt delays
- **Privacy**: IP location is less invasive than GPS
- **Reliability**: Works even if user denies permission

**Fallback Chain**:
1. IP geolocation (ip-api.com)
2. Browser locale (`navigator.language`)
3. Default to EUR

### 10. **Why Single Page Application?**

**Decision**: Keep entire app on one page

**Rationale**:
- **Focus**: Travelers need quick conversion, not navigation
- **Speed**: No page loads between actions
- **Simplicity**: Easier to maintain and test
- **Mobile**: Better experience on small screens

**Trade-offs**:
- Cannot deep-link to specific currencies
- Limited SEO opportunities (mitigated with SSR)
- All features must fit on one screen

---

## Performance Considerations

### Bundle Size Optimization
- **Tree Shaking**: Unused code is eliminated
- **Code Splitting**: Dynamic imports where beneficial
- **Tailwind PurgeCSS**: Removes unused CSS classes
- **No Heavy Libraries**: Avoid moment.js, lodash, etc.

### Current Bundle Sizes
```
Production Build:
├─ / (root page): 5.29 kB
├─ /api/rates: Server-side only
├─ /api/crypto-rates: Server-side only
└─ /api/geolocation: Server-side only
```

### Render Optimization
- **React.memo**: Used selectively for expensive components
- **useMemo/useCallback**: For expensive calculations only
- **Debouncing**: API calls are cached, not debounced (better UX)

### Network Optimization
- **Caching**: Multi-layer cache strategy reduces API calls
- **Compression**: Next.js automatically compresses responses
- **HTTP/2**: Multiple requests in parallel
- **CDN Ready**: Static assets can be served from CDN

---

## Security Considerations

### API Key Management
- **No Client Keys**: API keys (if needed) are server-side only
- **Environment Variables**: Sensitive config in `.env.local`
- **Rate Limiting**: Server-side routes can implement rate limiting

### Input Validation
- **Numeric Only**: Amount inputs accept numbers only
- **Range Validation**: Prevent negative or excessively large values
- **XSS Prevention**: React automatically escapes output
- **No User Authentication**: No passwords to manage

### Data Privacy
- **No Tracking**: No analytics or user tracking (by default)
- **Local Storage Only**: User data stays on device
- **No PII**: No personally identifiable information collected
- **No Backend Database**: No user data stored server-side

---

## Testing Strategy

### Test Coverage

**Unit Tests**: 27 passing, 1 skipped (28 total)

**Test Files**:
1. `rates-cache.test.ts` - Cache functionality (6 tests)
2. `currency-utils.test.ts` - Helper functions (6 tests)
3. `rates-client.test.ts` - Conversion logic (16 tests)

**Coverage Goals**:
- **Conversion Logic**: 100% (critical path)
- **Cache Utilities**: 100%
- **Helper Functions**: 100%
- **Components**: Integration tests recommended

### Test Philosophy
- **Pure Functions First**: Easiest to test
- **Mock External APIs**: Don't hit real APIs in tests
- **Mock localStorage**: Test environment has no DOM
- **Edge Cases**: Test zero, negative, very large numbers

---

## Future Enhancements

### Potential Features
1. **Historical Rates**: Show rate trends over time
2. **Favorites**: Star frequently used currencies
3. **Dark Mode**: System-based theme switching
4. **Offline Mode**: Service worker for full offline support
5. **Share Conversion**: Generate shareable links
6. **Calculator Mode**: Advanced math expressions
7. **Multi-Currency**: Compare more than 3 currencies at once
8. **Alerts**: Notify when rate reaches target
9. **Widgets**: Embeddable converter for other sites
10. **PWA**: Install as native app

### Scalability Considerations
- **Database**: If adding user accounts, use PostgreSQL/MongoDB
- **Real-time**: WebSockets for live rate updates
- **Analytics**: Add privacy-friendly analytics (e.g., Plausible)
- **CDN**: Deploy static assets to Cloudflare/Vercel Edge
- **Monitoring**: Add error tracking (e.g., Sentry)

---

## Deployment

### Recommended Platforms
- **Vercel** (recommended): Automatic deployments, edge functions
- **Netlify**: Similar features, easy setup
- **Railway**: Full-stack deployments
- **Self-hosted**: Docker container on any VPS

### Environment Variables
```bash
# None required for basic functionality
# Optional: Add API keys if using premium tiers
EXCHANGERATE_API_KEY=your_key_here
COINGECKO_API_KEY=your_key_here
```

### Build Commands
```bash
# Install dependencies
npm install

# Build production bundle
npm run build

# Start production server
npm start
```

### Monitoring
- **Uptime**: Use UptimeRobot or similar
- **Errors**: Set up error logging (Sentry)
- **Performance**: Lighthouse CI in deployment pipeline

---

## Conclusion

Currency Bridge is architected for **simplicity, performance, and user experience**. By leveraging modern web technologies like Next.js 15, React 19, and Tailwind CSS, while maintaining a clean architecture with intelligent caching and conversion logic, the application delivers a fast, reliable, and delightful currency conversion experience for travelers worldwide.

The architecture supports future growth while keeping the current implementation minimal and maintainable. Every design decision prioritizes the core use case: helping travelers quickly convert between currencies and crypto on their mobile devices.
