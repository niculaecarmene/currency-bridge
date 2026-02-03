import { NextRequest, NextResponse } from 'next/server';

/**
 * Geolocation API endpoint
 * Detects user's country from IP address using ip-api.com
 */
export async function GET(request: NextRequest) {
  try {
    // Get client IP from headers
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0] :
               request.headers.get('x-real-ip') ||
               'unknown';

    // For local development, ip-api will return the developer's actual location
    // In production, it will use the actual client IP
    const apiUrl = ip === 'unknown' || ip === '127.0.0.1' || ip === '::1'
      ? 'http://ip-api.com/json/'
      : `http://ip-api.com/json/${ip}`;

    const response = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Geolocation API request failed');
    }

    const data = await response.json();

    if (data.status === 'fail') {
      return NextResponse.json(
        { error: 'Failed to detect location', details: data.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      country: data.country,
      countryCode: data.countryCode,
      city: data.city,
      region: data.regionName,
    });

  } catch (error) {
    console.error('Geolocation error:', error);
    return NextResponse.json(
      { error: 'Failed to detect location' },
      { status: 500 }
    );
  }
}
