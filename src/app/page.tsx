import ConverterCard from '@/components/converter/ConverterCard';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8 sm:py-12 md:py-16">
        <div className="max-w-2xl mx-auto">
          <ConverterCard />
        </div>
      </div>
    </main>
  );
}
