import { useEffect, useRef } from "react";
import { isGoogleMapsConfigured, loadGoogleMapsSdk, type RouteInfo } from "@/lib/location-pricing";

const LEAFLET_CSS_ID = "leaflet-css-cdn";

function ensureLeafletCss() {
  if (typeof document === "undefined" || document.getElementById(LEAFLET_CSS_ID)) return;
  const link = document.createElement("link");
  link.id = LEAFLET_CSS_ID;
  link.rel = "stylesheet";
  link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
  document.head.appendChild(link);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type GoogleMapsWindow = Window & { google?: { maps?: any } };

export function LiveRouteMap({
  pickup,
  dropoff,
  route,
  loading,
}: {
  pickup: { label: string; lat: number; lng: number };
  dropoff: { label: string; lat: number; lng: number };
  route: RouteInfo | null;
  loading: boolean;
}) {
  const mapDivRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<import("leaflet").Map | null>(null);
  const leafletGroupRef = useRef<import("leaflet").LayerGroup | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const googleMapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const googleOverlaysRef = useRef<any[]>([]);

  useEffect(() => {
    let mounted = true;

    const renderLeaflet = () => {
      ensureLeafletCss();
      void import("leaflet").then((L) => {
        if (!mounted || !mapDivRef.current) return;

        if (!leafletMapRef.current) {
          const map = L.map(mapDivRef.current, {
            zoomControl: true,
            scrollWheelZoom: false,
          }).setView([pickup.lat, pickup.lng], 11);

          L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap",
            maxZoom: 18,
          }).addTo(map);

          leafletMapRef.current = map;
          leafletGroupRef.current = L.layerGroup().addTo(map);
        }

        const map = leafletMapRef.current;
        const group = leafletGroupRef.current!;
        group.clearLayers();

        const pickupIcon = L.divIcon({
          className: "",
          html: `<div style="width:16px;height:16px;border-radius:999px;background:#1f8a5b;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35);"></div>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });

        const dropoffIcon = L.divIcon({
          className: "",
          html: `<div style="width:16px;height:16px;border-radius:999px;background:#b88424;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35);"></div>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });

        L.marker([pickup.lat, pickup.lng], { icon: pickupIcon })
          .bindPopup(`<b>Pickup:</b> ${pickup.label}`)
          .addTo(group);

        L.marker([dropoff.lat, dropoff.lng], { icon: dropoffIcon })
          .bindPopup(`<b>Drop-off:</b> ${dropoff.label}`)
          .addTo(group);

        const lineCoords: Array<[number, number]> =
          route && route.coordinates.length >= 2
            ? route.coordinates
            : [
                [pickup.lat, pickup.lng],
                [dropoff.lat, dropoff.lng],
              ];

        const polyline = L.polyline(lineCoords, {
          color: "#185b78",
          weight: 4,
          opacity: 0.9,
        }).addTo(group);

        map.fitBounds(polyline.getBounds(), { padding: [36, 36] });
      });
    };

    if (isGoogleMapsConfigured()) {
      void loadGoogleMapsSdk().then((loaded) => {
        if (!mounted || !mapDivRef.current) return;
        const gMaps = (window as GoogleMapsWindow).google?.maps;
        if (!loaded || !gMaps?.Map) {
          renderLeaflet();
          return;
        }

        if (!googleMapRef.current) {
          googleMapRef.current = new gMaps.Map(mapDivRef.current, {
            center: { lat: pickup.lat, lng: pickup.lng },
            zoom: 11,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: false,
          });
        }

        const map = googleMapRef.current;
        for (const overlay of googleOverlaysRef.current) {
          overlay.setMap?.(null);
        }
        googleOverlaysRef.current = [];

        const pickupMarker = new gMaps.Marker({
          position: { lat: pickup.lat, lng: pickup.lng },
          map,
          title: `Pickup: ${pickup.label}`,
          label: { text: "A", color: "#ffffff", fontWeight: "bold" },
        });
        const dropoffMarker = new gMaps.Marker({
          position: { lat: dropoff.lat, lng: dropoff.lng },
          map,
          title: `Drop-off: ${dropoff.label}`,
          label: { text: "B", color: "#ffffff", fontWeight: "bold" },
        });

        const pathCoords =
          route && route.coordinates.length >= 2
            ? route.coordinates.map(([lat, lng]) => ({ lat, lng }))
            : [
                { lat: pickup.lat, lng: pickup.lng },
                { lat: dropoff.lat, lng: dropoff.lng },
              ];

        const polyline = new gMaps.Polyline({
          path: pathCoords,
          geodesic: true,
          strokeColor: "#185b78",
          strokeOpacity: 0.92,
          strokeWeight: 4,
          map,
        });

        googleOverlaysRef.current.push(pickupMarker, dropoffMarker, polyline);

        const bounds = new gMaps.LatLngBounds();
        for (const pt of pathCoords) bounds.extend(pt);
        map.fitBounds(bounds, 40);
      });
    } else {
      renderLeaflet();
    }

    return () => {
      mounted = false;
    };
  }, [pickup.lat, pickup.lng, pickup.label, dropoff.lat, dropoff.lng, dropoff.label, route]);

  useEffect(() => {
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        leafletGroupRef.current = null;
      }
      googleOverlaysRef.current = [];
      googleMapRef.current = null;
    };
  }, []);

  return (
    <div className="relative mt-4 overflow-hidden rounded-2xl border border-[#185b78]/20 bg-[#edf4f5]">
      <div ref={mapDivRef} className="h-56 w-full sm:h-64" />
      <div className="pointer-events-none absolute left-3 top-3 z-[400] flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[#13292e]/90 px-3 py-1 text-xs font-bold text-white shadow-sm backdrop-blur-sm">
          {loading
            ? "Calculating route…"
            : route
              ? `${route.distanceKm} km · ~${route.durationMin} min · ${route.source === "google" ? "Google route" : route.source === "osrm" ? "Road route" : "Estimated"}`
              : "Live route preview"}
        </span>
      </div>
    </div>
  );
}
