import { searchCities } from '@/data/cities';
import type { CityInfo } from '@/types/astrology';

interface OpenMeteoGeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  timezone?: string;
}

/**
 * Search worldwide cities/towns/villages with exact lat, lon & IANA timezone.
 * 1. Returns instant matches from our curated Tamil Nadu, India & Diaspora database.
 * 2. Enriches results live via Open-Meteo Geocoding API (free, no API key, CORS-enabled).
 */
export async function searchLocationsWorldwide(
  query: string,
  signal?: AbortSignal
): Promise<{ results: CityInfo[]; source: 'local' | 'live' }> {
  const q = query.trim();
  const localMatches = searchCities(q);

  if (q.length < 2 || /[\u0B80-\u0BFF]/.test(q)) {
    return { results: localMatches, source: 'local' };
  }

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=10&language=en&format=json`;
    const res = await fetch(url, { signal });
    if (!res.ok) return { results: localMatches, source: 'local' };

    const data = (await res.json()) as { results?: OpenMeteoGeoResult[] };
    const remote: CityInfo[] = (data.results ?? [])
      .filter((r) => Number.isFinite(r.latitude) && Number.isFinite(r.longitude))
      .map((r) => ({
        name: r.name,
        state: r.admin1,
        country: r.country || 'Unknown',
        lat: Number(r.latitude.toFixed(4)),
        lon: Number(r.longitude.toFixed(4)),
        tz: r.timezone || 'UTC',
      }));

    if (remote.length === 0) return { results: localMatches, source: 'local' };

    // Merge & deduplicate by lowercase name + country + rounded coords
    const seen = new Set<string>();
    const merged: CityInfo[] = [];
    for (const item of [...localMatches, ...remote]) {
      const key = `${item.name.toLowerCase()}|${item.country.toLowerCase()}|${(item.state || '').toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
    }

    return { results: merged.slice(0, 14), source: 'live' };
  } catch {
    return { results: localMatches, source: 'local' };
  }
}

/**
 * Resolve user's current browser coordinates & timezone via Geolocation API
 * with optional reverse-geocoding via BigDataCloud (free, no key, CORS-enabled).
 */
export async function detectCurrentLocation(): Promise<CityInfo> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new Error('Geolocation is not supported by your browser.');
  }

  const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000,
    });
  });

  const lat = Number(pos.coords.latitude.toFixed(4));
  const lon = Number(pos.coords.longitude.toFixed(4));
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  try {
    const revUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
    const res = await fetch(revUrl);
    if (res.ok) {
      const info = (await res.json()) as {
        city?: string;
        locality?: string;
        principalSubdivision?: string;
        countryName?: string;
      };
      return {
        name: info.city || info.locality || 'Current Location',
        state: info.principalSubdivision || undefined,
        country: info.countryName || 'Unknown',
        lat,
        lon,
        tz,
      };
    }
  } catch {
    // Fallback to raw coordinates + browser timezone
  }

  return {
    name: `My Location (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
    country: 'GPS',
    lat,
    lon,
    tz,
  };
}
