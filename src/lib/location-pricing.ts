import type { Car } from "@/lib/cars";
import { googlePlaceDetails, googlePlacesAutocomplete } from "@/lib/booking-store";

export type PlaceSuggestion = {
  label: string;
  sublabel: string;
  kind: "airport" | "district" | "landmark";
  lat: number;
  lng: number;
  placeId?: string | undefined;
};

export type RouteInfo = {
  distanceKm: number;
  durationMin: number;
  coordinates: Array<[number, number]>; // [lat, lng]
  source: "google" | "osrm" | "estimate";
};

function readViteEnv(key: string): string {
  const env = import.meta.env as Record<string, string | undefined>;
  return env[key]?.trim() || "";
}

export function getGoogleMapsJsKey(): string {
  return readViteEnv("VITE_GOOGLE_MAPS_API_KEY") || readViteEnv("VITE_GOOGLE_PLACES_API_KEY");
}

export function getGooglePlacesKey(): string {
  return readViteEnv("VITE_GOOGLE_PLACES_API_KEY") || readViteEnv("VITE_GOOGLE_MAPS_API_KEY");
}

export function getGoogleDirectionsKey(): string {
  return readViteEnv("VITE_GOOGLE_DIRECTIONS_API_KEY") || readViteEnv("VITE_GOOGLE_MAPS_API_KEY");
}

export function isGoogleMapsConfigured(): boolean {
  return Boolean(getGoogleMapsJsKey());
}

export function isGooglePlacesConfigured(): boolean {
  return Boolean(getGooglePlacesKey());
}

export const POPULAR_UAE_PLACES: PlaceSuggestion[] = [
  {
    label: "Dubai International Airport (DXB)",
    sublabel: "Airport · Dubai",
    kind: "airport",
    lat: 25.2532,
    lng: 55.3657,
  },
  {
    label: "Zayed International Airport (AUH)",
    sublabel: "Airport · Abu Dhabi",
    kind: "airport",
    lat: 24.4439,
    lng: 54.6511,
  },
  {
    label: "Al Maktoum International Airport (DWC)",
    sublabel: "Airport · Dubai",
    kind: "airport",
    lat: 24.8964,
    lng: 55.1614,
  },
  {
    label: "Downtown Dubai",
    sublabel: "District · Dubai",
    kind: "district",
    lat: 25.1972,
    lng: 55.2744,
  },
  {
    label: "Dubai Marina",
    sublabel: "District · Dubai",
    kind: "district",
    lat: 25.0805,
    lng: 55.1403,
  },
  {
    label: "Palm Jumeirah",
    sublabel: "District · Dubai",
    kind: "district",
    lat: 25.1124,
    lng: 55.139,
  },
  {
    label: "Business Bay",
    sublabel: "District · Dubai",
    kind: "district",
    lat: 25.1851,
    lng: 55.2666,
  },
  {
    label: "Sheikh Zayed Grand Mosque",
    sublabel: "Landmark · Abu Dhabi",
    kind: "landmark",
    lat: 24.4128,
    lng: 54.475,
  },
];

export type DistanceRate = {
  baseAed: number;
  perKmAed: number;
};

/** Editable per-category rates used for live distance-based quotes (AED). */
export const CATEGORY_DISTANCE_RATES: Record<string, DistanceRate> = {
  "VIP Van": { baseAed: 180, perKmAed: 6 },
  "VIP Airport SUV": { baseAed: 220, perKmAed: 8 },
  "VIP Chauffeur": { baseAed: 160, perKmAed: 6 },
  "Family SUV": { baseAed: 190, perKmAed: 7 },
  "Family MPV": { baseAed: 140, perKmAed: 5 },
  "Group Coach": { baseAed: 380, perKmAed: 10 },
  "Executive Sedan": { baseAed: 150, perKmAed: 5.5 },
  "Luxury SUV": { baseAed: 250, perKmAed: 8.5 },
  "Ultra Luxury": { baseAed: 650, perKmAed: 16 },
  "Super Luxury": { baseAed: 750, perKmAed: 18 },
  Supercar: { baseAed: 950, perKmAed: 22 },
  "Sports GT": { baseAed: 800, perKmAed: 18 },
};

export function calculateCarDistancePrice(
  car: Pick<Car, "category">,
  distanceKm: number,
  service: string,
): { totalAed: number; baseAed: number; perKmAed: number; distanceKm: number } {
  const rate = CATEGORY_DISTANCE_RATES[car.category] ?? { baseAed: 180, perKmAed: 6 };
  const safeKm = Math.max(0, Math.round(distanceKm * 10) / 10);
  const serviceExtra =
    service === "Wedding transfer" ? 150 : service === "Hourly chauffeur" ? 100 : 0;
  const rawTotal = rate.baseAed + safeKm * rate.perKmAed + serviceExtra;
  const totalAed = Math.round(rawTotal / 5) * 5;
  return {
    totalAed,
    baseAed: rate.baseAed,
    perKmAed: rate.perKmAed,
    distanceKm: safeKm,
  };
}

// ---------------------------------------------------------------------------
// Google Maps JavaScript SDK loader (singleton)
// ---------------------------------------------------------------------------
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type GoogleMapsWindow = Window & { google?: { maps?: any } };

let googleMapsPromise: Promise<boolean> | null = null;

export function loadGoogleMapsSdk(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  const w = window as GoogleMapsWindow;
  if (w.google?.maps?.places) return Promise.resolve(true);

  const apiKey = getGoogleMapsJsKey();
  if (!apiKey) return Promise.resolve(false);

  if (!googleMapsPromise) {
    googleMapsPromise = new Promise<boolean>((resolve) => {
      const existing = document.getElementById("limovia-google-maps-sdk");
      if (existing) {
        existing.addEventListener("load", () =>
          resolve(Boolean((window as GoogleMapsWindow).google?.maps)),
        );
        existing.addEventListener("error", () => resolve(false));
        return;
      }
      const script = document.createElement("script");
      script.id = "limovia-google-maps-sdk";
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places&region=AE&language=en`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve(Boolean((window as GoogleMapsWindow).google?.maps));
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });
  }
  return googleMapsPromise;
}

export async function resolveGooglePlaceCoords(place: PlaceSuggestion): Promise<PlaceSuggestion> {
  if (!place.placeId) return place;

  // 1. Prefer server-side Google Places Details (uses VITE_GOOGLE_PLACES_API_KEY directly)
  try {
    const coords = await googlePlaceDetails({ data: { placeId: place.placeId } });
    if (coords && typeof coords.lat === "number" && typeof coords.lng === "number") {
      return { ...place, lat: coords.lat, lng: coords.lng };
    }
  } catch {
    // Fall through to browser SDK
  }

  const loaded = await loadGoogleMapsSdk();
  const gMaps = (window as GoogleMapsWindow).google?.maps;
  if (!loaded || !gMaps?.places?.PlacesService) return place;

  return new Promise<PlaceSuggestion>((resolve) => {
    const service = new gMaps.places.PlacesService(document.createElement("div"));
    service.getDetails(
      { placeId: place.placeId, fields: ["geometry", "name", "formatted_address"] },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (result: any, status: string) => {
        if (status === "OK" && result?.geometry?.location) {
          resolve({
            ...place,
            lat: result.geometry.location.lat(),
            lng: result.geometry.location.lng(),
          });
        } else {
          resolve(place);
        }
      },
    );
  });
}

async function searchGooglePlaces(query: string): Promise<PlaceSuggestion[]> {
  const loaded = await loadGoogleMapsSdk();
  const gMaps = (window as GoogleMapsWindow).google?.maps;
  if (!loaded || !gMaps?.places?.AutocompleteService) return [];

  return new Promise<PlaceSuggestion[]>((resolve) => {
    const service = new gMaps.places.AutocompleteService();
    service.getPlacePredictions(
      {
        input: query,
        componentRestrictions: { country: "ae" },
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (predictions: any[] | null, status: string) => {
        if (status !== "OK" || !Array.isArray(predictions)) {
          resolve([]);
          return;
        }
        resolve(
          predictions.slice(0, 8).map((pred) => {
            const label = pred.structured_formatting?.main_text || pred.description;
            const sublabel = pred.structured_formatting?.secondary_text || "UAE";
            const isAirport =
              (Array.isArray(pred.types) && pred.types.includes("airport")) ||
              /airport|terminal|dxb|auh|dwc/i.test(pred.description || "");
            return {
              label,
              sublabel,
              kind: isAirport ? "airport" : "district",
              lat: 25.2048,
              lng: 55.2708,
              placeId: pred.place_id,
            };
          }),
        );
      },
    );
  });
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export async function searchUaePlaces(query: string): Promise<PlaceSuggestion[]> {
  const q = query.trim();
  if (q.length < 2) return POPULAR_UAE_PLACES;

  const qLower = q.toLowerCase();
  const localMatches = POPULAR_UAE_PLACES.filter(
    (p) => p.label.toLowerCase().includes(qLower) || p.sublabel.toLowerCase().includes(qLower),
  );

  // 1. Prefer server-side Google Places Autocomplete (uses VITE_GOOGLE_PLACES_API_KEY directly)
  try {
    const serverGoogle = await googlePlacesAutocomplete({ data: { query: q } });
    if (serverGoogle.source === "google" && serverGoogle.places.length > 0) {
      return serverGoogle.places;
    }
  } catch {
    // Fall through to browser SDK
  }

  // 2. Fallback: Browser Google Places AutocompleteService
  if (isGooglePlacesConfigured()) {
    const googleResults = await searchGooglePlaces(q);
    if (googleResults.length > 0) {
      return googleResults;
    }
  }

  // 2. Fallback: Photon (Komoot) + Nominatim (OpenStreetMap)
  const [photonRes, nominatimRes] = await Promise.allSettled([
    fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=10&lat=25.2048&lon=55.2708&lang=en`,
      { headers: { Accept: "application/json" } },
    ).then(async (r) => {
      if (!r.ok) return [] as PlaceSuggestion[];
      const data = (await r.json()) as {
        features?: Array<{
          geometry?: { coordinates?: [number, number] };
          properties?: {
            name?: string;
            street?: string;
            housenumber?: string;
            district?: string;
            city?: string;
            state?: string;
            countrycode?: string;
            osm_key?: string;
          };
        }>;
      };
      return (data.features ?? [])
        .filter(
          (f) => !f.properties?.countrycode || f.properties.countrycode.toUpperCase() === "AE",
        )
        .map((f): PlaceSuggestion | null => {
          const coords = f.geometry?.coordinates;
          if (!coords || coords.length < 2) return null;
          const p = f.properties ?? {};
          const streetLine = [p.housenumber, p.street].filter(Boolean).join(" ");
          const label = p.name?.trim() || streetLine || p.district || p.city || q;
          const subParts = [p.name ? streetLine : "", p.district, p.city, p.state].filter(
            (v): v is string => Boolean(v && v.trim() && v !== label),
          );
          const sublabel = [...new Set(subParts)].slice(0, 3).join(" · ") || "UAE";
          const isAirport =
            p.osm_key === "aeroway" || /airport|terminal|dxb|auh|dwc/i.test(`${label} ${sublabel}`);
          return {
            label,
            sublabel,
            kind: isAirport ? "airport" : "district",
            lat: coords[1],
            lng: coords[0],
          };
        })
        .filter((item): item is PlaceSuggestion => Boolean(item));
    }),
    fetch(
      `https://nominatim.openstreetmap.org/search?format=json&countrycodes=ae&limit=8&addressdetails=1&q=${encodeURIComponent(q)}`,
      { headers: { Accept: "application/json" } },
    ).then(async (r) => {
      if (!r.ok) return [] as PlaceSuggestion[];
      const rows = (await r.json()) as Array<{
        display_name: string;
        name?: string;
        lat: string;
        lon: string;
        class?: string;
      }>;
      return rows.map((row): PlaceSuggestion => {
        const parts = row.display_name.split(",").map((s) => s.trim());
        const title = row.name?.trim() || parts[0] || row.display_name;
        const sublabel = parts.slice(1, 4).join(" · ") || "UAE";
        const isAirport =
          row.class === "aeroway" || /airport|terminal|dxb|auh|dwc/i.test(row.display_name);
        return {
          label: title,
          sublabel,
          kind: isAirport ? "airport" : "district",
          lat: Number(row.lat),
          lng: Number(row.lon),
        };
      });
    }),
  ]);

  const photonItems = photonRes.status === "fulfilled" ? photonRes.value : [];
  const nominatimItems = nominatimRes.status === "fulfilled" ? nominatimRes.value : [];

  const seen = new Set<string>();
  const combined = [...localMatches, ...photonItems, ...nominatimItems].filter((item) => {
    const key = `${item.label.toLowerCase()}|${item.lat.toFixed(3)}|${item.lng.toFixed(3)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return combined.length > 0 ? combined.slice(0, 10) : POPULAR_UAE_PLACES;
}

export async function fetchDrivingRoute(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
): Promise<RouteInfo> {
  // 1. Prefer Google DirectionsService when Google Maps SDK is loaded
  if (getGoogleDirectionsKey() || isGoogleMapsConfigured()) {
    const loaded = await loadGoogleMapsSdk();
    const gMaps = (window as GoogleMapsWindow).google?.maps;
    if (loaded && gMaps?.DirectionsService) {
      const googleRoute = await new Promise<RouteInfo | null>((resolve) => {
        const service = new gMaps.DirectionsService();
        service.route(
          {
            origin: { lat: from.lat, lng: from.lng },
            destination: { lat: to.lat, lng: to.lng },
            travelMode: gMaps.TravelMode.DRIVING,
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (result: any, status: string) => {
            if (status !== "OK" || !result?.routes?.[0]?.legs?.[0]) {
              resolve(null);
              return;
            }
            const leg = result.routes[0].legs[0];
            const path: Array<[number, number]> = (result.routes[0].overview_path ?? []).map(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (pt: any) => [pt.lat(), pt.lng()],
            );
            resolve({
              distanceKm: Math.max(1, Math.round((leg.distance.value / 1000) * 10) / 10),
              durationMin: Math.max(5, Math.round(leg.duration.value / 60)),
              coordinates:
                path.length >= 2
                  ? path
                  : [
                      [from.lat, from.lng],
                      [to.lat, to.lng],
                    ],
              source: "google",
            });
          },
        );
      });
      if (googleRoute) return googleRoute;
    }
  }

  // 2. Free OSRM routing: a real road route, unlike the straight-line fallback below.
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`OSRM ${response.status}`);
    const data = (await response.json()) as {
      routes?: Array<{
        distance: number;
        duration: number;
        geometry?: { coordinates?: Array<[number, number]> };
      }>;
    };
    const route = data.routes?.[0];
    if (!route) throw new Error("No route");

    const coords: Array<[number, number]> = (route.geometry?.coordinates ?? []).map(
      ([lng, lat]) => [lat, lng],
    );

    return {
      distanceKm: Math.max(1, Math.round((route.distance / 1000) * 10) / 10),
      durationMin: Math.max(5, Math.round(route.duration / 60)),
      coordinates:
        coords.length >= 2
          ? coords
          : [
              [from.lat, from.lng],
              [to.lat, to.lng],
            ],
      source: "osrm",
    };
  } catch {
    const straightKm = haversineKm(from, to);
    const estimateKm = Math.max(1, Math.round(straightKm * 1.2 * 10) / 10);
    return {
      distanceKm: estimateKm,
      durationMin: Math.max(5, Math.round(estimateKm * 1.2)),
      coordinates: [
        [from.lat, from.lng],
        [to.lat, to.lng],
      ],
      source: "estimate",
    };
  }
}
