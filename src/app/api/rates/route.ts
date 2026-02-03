import { NextRequest, NextResponse } from 'next/server';

/**
 * Exchange rates API endpoint
 * Fetches rates from exchangerate-api.com
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const base = searchParams.get('base') || 'USD';

    // Use exchangerate-api.com free tier
    const apiUrl = `https://api.exchangerate-api.com/v4/latest/${base}`;

    const response = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/json',
      },
      // Cache for 1 hour at the edge
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      throw new Error(`Exchange rate API returned ${response.status}`);
    }

    const data = await response.json();

    // Transform to our format
    const rates = {
      base: data.base,
      date: data.date,
      rates: data.rates,
      lastUpdated: new Date().toISOString(),
    };

    return NextResponse.json(rates);

  } catch (error) {
    console.error('Exchange rate API error:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch exchange rates',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
