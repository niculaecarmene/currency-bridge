export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-4xl font-bold text-center text-gray-900 mb-2">
            Currency Bridge
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Dual Currency + Crypto Converter
          </p>

          {/* Converter card will be added in Step 2 */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <p className="text-center text-gray-500">
              Converter component coming in Step 2...
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
