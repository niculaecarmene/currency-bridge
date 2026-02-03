# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Currency Bridge** is a dual currency + crypto traveler converter web application. Users can instantly convert between two fiat currencies and a cryptocurrency in real-time with a clean, mobile-first interface. The app automatically detects the user's location to set the initial currency and remembers preferences across sessions.

## Project Goals

When traveling, users open the website and instantly see:
- A clean dual-currency + crypto converter
- Automatic currency detection based on user location
- Two currencies + one cryptocurrency with real-time conversion
- Country flags for each currency
- Simple, fast, mobile-first design
- Single-page application (no complexity)

## Core Features

### 1. Three-Way Conversion System
- **Currency A** (Fiat): Base currency with flag and code (e.g., EUR 🇪🇺)
- **Currency B** (Fiat): Secondary currency with flag and code (e.g., RON 🇷🇴)
- **Crypto C**: Main cryptocurrency with symbol (e.g., BTC ₿)
- All three convert in real-time as user types
- User can change any of the three independently
- Swap button to quickly exchange Currency A ↔ Currency B

### 2. Intelligent Currency Detection
When opening the app for the first time (no cached data):
1. **Primary:** IP-based geolocation (server-side or client-side via geolocation endpoint)
2. **Fallback:** Browser locale (navigator.language)
3. **Final Fallback:** EUR (Europe)
4. **Default Crypto:** Bitcoin (BTC)

### 3. User Preferences & Caching
- Cache last selected Currency A, Currency B, and Crypto in browser localStorage
- Cache exchange rates to reduce API calls
- Remember user preferences on reload
- Show "Last updated" timestamp for rates

### 4. Real-Time Exchange Rates
- Use reliable exchange-rate API endpoint
- Implement caching to avoid excessive API calls
- Handle API failures gracefully (show last known rate or error state)
- Support both fiat and cryptocurrency rates
- Update rates intelligently (not on every keystroke)

### 5. Mobile-First Design
- Clean, minimal UI with plenty of whitespace
- No clutter, focused on conversion task
- Responsive across all device sizes
- Fast load times

### 6. Accessibility
- Readable fonts and contrast
- Focus states for keyboard navigation
- Keyboard-friendly interactions
- ARIA labels for screen readers

## Technology Stack

### Frontend Framework
**Next.js 15** with React 19
- Server-side rendering for fast initial load
- Built-in API routes for backend logic
- Excellent mobile performance
- TypeScript for type safety

### Styling
**Tailwind CSS**
- Mobile-first responsive design
- Minimal bundle size
- Utility-first approach
- Fast development

### Exchange Rate API
**Exchange Rate API** (exchangerate-api.com) or **Fixer.io**
- Free tier available
- Reliable real-time rates
- Supports both fiat and crypto currencies
- Good uptime and documentation

### Geolocation
**IP-API.com** (free, no API key required)
- Server-side geolocation via Next.js API route
- Simple REST API
- Fallback to browser locale (navigator.language)
- Final fallback to EUR

### Flags
**Emoji Flags**
- No external dependencies
- Zero load time
- Works everywhere
- Unicode standard support

### State Management
**React Hooks + localStorage**
- useState for component state
- useEffect for side effects
- localStorage for persistence
- No heavy state management library needed

### Testing
**Vitest** + **React Testing Library**
- Unit tests for conversion logic
- Integration tests for API routes
- Component tests for UI
- Fast execution

## Architecture

### Project Structure
```
currency-bridge/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes
│   │   │   ├── rates/        # Exchange rate endpoint
│   │   │   └── geolocation/  # IP geolocation endpoint
│   │   ├── layout.tsx        # Root layout
│   │   └── page.tsx          # Main converter page
│   ├── components/
│   │   ├── converter/        # Main converter component
│   │   ├── currency-selector/# Currency/crypto dropdown
│   │   ├── amount-input/     # Numeric input field
│   │   └── swap-button/      # Swap currencies button
│   ├── lib/
│   │   ├── api/              # API client functions
│   │   ├── conversion/       # Conversion logic
│   │   ├── cache/            # Caching utilities
│   │   └── constants/        # Currency/crypto lists
│   ├── hooks/                # Custom React hooks
│   └── types/                # TypeScript type definitions
├── tests/                    # Test files
├── public/                   # Static assets
├── CLAUDE.md                 # This file
└── package.json
```

### Key Components

#### 1. Converter Card (`components/converter/ConverterCard.tsx`)
Main UI component containing:
- Three selectors (Currency A, Currency B, Crypto)
- Amount input field
- Real-time conversion display
- Swap button
- Last updated timestamp

#### 2. Currency Selector (`components/currency-selector/CurrencySelector.tsx`)
Dropdown/select component:
- Displays flag emoji + currency code
- Searchable/filterable list
- Supports both fiat and crypto
- Accessible keyboard navigation

#### 3. Conversion Logic (`lib/conversion/converter.ts`)
Pure functions for:
- Currency A → Currency B
- Currency A → Crypto
- Currency B → Crypto
- Rate calculations
- Precision handling

#### 4. Cache Manager (`lib/cache/cache-manager.ts`)
Handles:
- Exchange rate caching (avoid excessive API calls)
- User preference caching (localStorage)
- Cache expiration logic
- Cache invalidation

#### 5. API Routes
**`/api/rates`** - Exchange rate fetching
- Fetches rates from external API
- Returns cached rates if available
- Handles errors gracefully

**`/api/geolocation`** - IP-based location detection
- Detects user's country from IP
- Returns currency code for that country
- Fallback to browser locale

### Data Flow

1. **Initial Load:**
   - Check localStorage for cached preferences
   - If no cache: call geolocation API → determine Currency A
   - Set Currency B based on user's typical travel patterns or EUR
   - Set Crypto to BTC
   - Fetch exchange rates from API
   - Cache rates and preferences

2. **User Input:**
   - User types amount in any of the three fields
   - Conversion logic calculates other two amounts
   - Display updates in real-time
   - No API call needed (uses cached rates)

3. **Currency Change:**
   - User selects new currency/crypto
   - Fetch new rate if not in cache
   - Recalculate conversions
   - Save preference to localStorage

4. **Swap Action:**
   - Exchange Currency A ↔ Currency B
   - Maintain same amount
   - Recalculate based on swapped rates
   - Update localStorage

### Caching Strategy

#### Exchange Rates Cache
- Cache rates in memory and localStorage
- Expiration: 1 hour (configurable)
- Fetch new rates only when expired or not in cache
- Show "Last updated" timestamp

#### User Preferences Cache
- Store in localStorage:
  - `currencyA`: string (e.g., "EUR")
  - `currencyB`: string (e.g., "RON")
  - `crypto`: string (e.g., "BTC")
  - `lastAmount`: number
- Persist indefinitely until user clears browser data

### Error Handling

#### API Failures
- Display last known cached rate
- Show error message if no cache available
- Retry mechanism with exponential backoff
- Graceful degradation

#### Network Offline
- Use cached rates
- Show warning "Rates may be outdated"
- Continue to function with last known data

#### Invalid Input
- Validate numeric input
- Show friendly error messages
- Prevent invalid characters
- Handle edge cases (0, negative, very large numbers)

## Development Workflow

### 10-Step Implementation Plan

**Step 1:** Project initialization and setup
- Create Next.js project with TypeScript and Tailwind
- Set up folder structure
- Configure basic dependencies
- Initialize git repository

**Step 2:** Create base layout and UI components
- Single-page layout
- Currency converter card structure
- Responsive design foundation
- Basic styling with Tailwind

**Step 3:** Implement currency + crypto selection UI
- Dropdowns for Currency A, Currency B, and Crypto
- Flag emoji display for currencies
- Crypto symbols for cryptocurrencies
- Currency/crypto lists and data

**Step 4:** Implement geolocation detection
- Server-side API route for IP geolocation
- Browser locale fallback
- Default to EUR
- Test detection logic

**Step 5:** Integrate exchange rate API
- API route for fetching rates
- Support fiat and crypto rates
- Error handling
- Rate caching logic

**Step 6:** Implement real-time conversion
- Amount input handling
- Live calculation display
- Three-way conversion logic
- Swap functionality

**Step 7:** Add caching mechanisms
- Exchange rate caching (reduce API calls)
- localStorage for user preferences (currencies + crypto)
- Last updated timestamp
- Cache expiration

**Step 8:** Error handling and loading states
- API failure handling
- Loading indicators
- Graceful degradation
- User feedback

**Step 9:** Accessibility and polish
- Keyboard navigation
- Focus states
- ARIA labels
- Final UI refinements
- Performance optimization

**Step 10:** Testing and quality assurance
- Unit tests for conversion logic
- Integration tests for API routes
- Component tests
- E2E tests
- Final production build

### Commands

```bash
# Install dependencies
npm install

# Development server
npm run dev              # Start at localhost:3000

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm run test            # Run all tests
npm run test:watch      # Watch mode
npm run test:coverage   # Coverage report

# Linting
npm run lint

# Type checking
npm run type-check
```

## Implementation Guidelines

### Code Standards
- Use TypeScript for all files
- Follow React best practices
- Functional components with hooks
- Use Tailwind for styling (no custom CSS)
- Keep components small and focused
- Write pure functions for business logic

### Testing Requirements
- Unit tests for conversion logic (100% coverage)
- Integration tests for API routes
- Component tests for UI interactions
- Test error scenarios
- Test caching behavior
- Test accessibility

### Performance
- Optimize for mobile devices
- Minimize bundle size
- Lazy load non-critical components
- Cache aggressively
- Debounce API calls
- Use React.memo where appropriate

### Security
- Sanitize all user input
- Validate numeric inputs
- Secure API endpoints
- No sensitive data in localStorage
- Handle API keys securely (environment variables)

### Accessibility (a11y)
- Semantic HTML
- ARIA labels for custom components
- Keyboard navigation support
- Focus management
- Color contrast ratios (WCAG AA)
- Screen reader friendly

## Currency and Crypto Data

### Supported Fiat Currencies
Common currencies with emoji flags:
- EUR 🇪🇺 (Euro)
- USD 🇺🇸 (US Dollar)
- GBP 🇬🇧 (British Pound)
- RON 🇷🇴 (Romanian Leu)
- JPY 🇯🇵 (Japanese Yen)
- CHF 🇨🇭 (Swiss Franc)
- CAD 🇨🇦 (Canadian Dollar)
- AUD 🇦🇺 (Australian Dollar)
- And more...

### Supported Cryptocurrencies
- BTC (Bitcoin) ₿
- ETH (Ethereum) Ξ
- LTC (Litecoin) Ł
- USDT (Tether) ₮
- BNB (Binance Coin)
- XRP (Ripple)
- ADA (Cardano)
- DOGE (Dogecoin)

### Flag Emoji Mapping
Use Unicode flag emojis based on ISO 3166-1 alpha-2 country codes:
```typescript
const flagMap: Record<string, string> = {
  'EUR': '🇪🇺', // European Union
  'USD': '🇺🇸', // United States
  'GBP': '🇬🇧', // United Kingdom
  'RON': '🇷🇴', // Romania
  // ... etc
}
```

## API Integration

### Exchange Rate API Endpoints
Example using exchangerate-api.com:
```
GET https://api.exchangerate-api.com/v4/latest/EUR
```

Response:
```json
{
  "base": "EUR",
  "date": "2026-02-03",
  "rates": {
    "USD": 1.08,
    "GBP": 0.86,
    "BTC": 0.000017,
    ...
  }
}
```

### Geolocation API
Example using ip-api.com:
```
GET http://ip-api.com/json/
```

Response:
```json
{
  "status": "success",
  "country": "Romania",
  "countryCode": "RO",
  "currency": "RON"
}
```

## Important Notes

1. **Single Page Application:** Keep it simple with one main page, no complex routing

2. **Mobile-First:** Design for mobile, then enhance for desktop

3. **Real-Time Updates:** Conversion happens as user types, but API calls are rate-limited

4. **No Authentication:** This is a public utility tool, no login required

5. **Privacy:** No user tracking, no analytics (unless explicitly added later)

6. **Offline Support:** Use cached rates when offline

7. **Progressive Enhancement:** Work without JavaScript for basic functionality

8. **Step-by-Step Development:** Each step requires approval before proceeding to the next

9. **Crypto Flexibility:** User can change from default BTC to any supported cryptocurrency

10. **Three-Way Conversion:** All three values (Currency A, Currency B, Crypto) update simultaneously

## Before Each Step

Before implementing each of the 10 steps:
1. **State clearly:** What will be done in this step
2. **Explain why:** The reasoning behind the approach
3. **Provide exact files:** List all files to be created/modified
4. **Show code changes:** Full code for new files, exact changes for modifications
5. **Wait for approval:** Do not proceed until user approves

## Quality Checklist

Before considering the project complete:
- [ ] All 10 steps implemented and tested
- [ ] Unit tests written and passing
- [ ] Integration tests written and passing
- [ ] Component tests written and passing
- [ ] Accessibility audit passed
- [ ] Mobile responsive on all breakpoints
- [ ] Works offline with cached data
- [ ] Error states handled gracefully
- [ ] Loading states implemented
- [ ] Performance optimized
- [ ] Code documented
- [ ] Production build successful
- [ ] User preferences persist correctly
- [ ] All three conversions work simultaneously
- [ ] Geolocation detection works with fallbacks
