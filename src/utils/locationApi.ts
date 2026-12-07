export interface LocationResult {
  name: string;
  displayName: string;
  lat: number;
  lon: number;
}

/**
 * Searches any neighborhood, thana, or city in Bangladesh using OpenStreetMap Nominatim API.
 */
export async function searchBangladeshAreas(query: string): Promise<LocationResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
    trimmed
  )}&countrycodes=bd&format=json&addressdetails=1&limit=6`;

  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    throw new Error(`Location API error: ${res.status}`);
  }

  const data = (await res.json()) as Array<{
    display_name: string;
    lat: string;
    lon: string;
    address?: {
      neighbourhood?: string;
      suburb?: string;
      quarter?: string;
      town?: string;
      city_district?: string;
      city?: string;
      state_district?: string;
    };
  }>;

  return data.map((item) => {
    const addr = item.address ?? {};
    const shortName =
      addr.neighbourhood ||
      addr.suburb ||
      addr.quarter ||
      addr.town ||
      addr.city_district ||
      addr.city ||
      addr.state_district ||
      item.display_name.split(',')[0].trim();

    return {
      name: shortName,
      displayName: item.display_name,
      lat: Number(item.lat),
      lon: Number(item.lon),
    };
  });
}

/**
 * Reverse geocodes GPS coordinates to a readable Bangladesh neighborhood name.
 */
export async function reverseGeocodeArea(lat: number, lon: number): Promise<LocationResult> {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  });
  if (!res.ok) {
    return {
      name: 'Current Location',
      displayName: `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
      lat,
      lon,
    };
  }
  const data = (await res.json()) as {
    display_name?: string;
    address?: {
      neighbourhood?: string;
      suburb?: string;
      quarter?: string;
      town?: string;
      city_district?: string;
      city?: string;
    };
  };
  const addr = data.address ?? {};
  const shortName =
    addr.neighbourhood ||
    addr.suburb ||
    addr.quarter ||
    addr.town ||
    addr.city_district ||
    addr.city ||
    data.display_name?.split(',')[0]?.trim() ||
    'Current Location';

  return {
    name: shortName,
    displayName: data.display_name || shortName,
    lat,
    lon,
  };
}

/**
 * Calculates real-world distance in kilometers between two GPS points (Haversine formula).
 */
export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}
