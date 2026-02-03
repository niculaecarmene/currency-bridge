# Currency Bridge

A dual currency + crypto traveler converter web application built with Next.js 15, React 19, and TypeScript.

## Features

- 🌍 Automatic currency detection based on location
- 💱 Real-time conversion between two fiat currencies and one cryptocurrency
- 🏳️ Country flags for each currency (emoji-based)
- 📱 Mobile-first responsive design
- 💾 Local caching of preferences and exchange rates
- ⚡ Fast and lightweight

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

4. (Optional) Add your Exchange Rate API key to `.env`

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

### Testing

```bash
# Run all tests
npm run test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Other Commands

```bash
# Lint code
npm run lint

# Type check
npm run type-check
```

## Project Structure

```
src/
├── app/                 # Next.js App Router
│   ├── api/            # API routes
│   ├── layout.tsx      # Root layout
│   └── page.tsx        # Home page
├── components/         # React components
├── lib/               # Utilities and business logic
├── hooks/             # Custom React hooks
└── types/             # TypeScript type definitions
```

## Documentation

See [CLAUDE.md](./CLAUDE.md) for comprehensive project documentation.

## License

MIT
