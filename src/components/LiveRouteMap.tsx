import { useEffect, useRef } from "react";
import type { RouteInfo } from "@/lib/location-pricing";

const LEAFLET_CSS_ID = "leaflet-css-cdn";

function ensureLeafletCss() {
  if (typeof document === "undefined" || document.getElementById(LEAFLET_CSS_ID)) return;
  const link = document.createElement("link");
  link.id = LEAFLET_CSS_ID;
  link.rel = "stylesheet";
  link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
  document.head.appendChild(link);
}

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
  const mapInstanceRef = useRef<import("leaflet").Map | null>(null);
  const layerGroupRef = useRef<import("leaflet").LayerGroup | null>(null);

  useEffect(() => {
    let mounted = true;
    ensureLeafletCss();

    void import("leaflet").then((L) => {
      if (!mounted || !mapDivRef.current) return;

      if (!mapInstanceRef.current) {
        const map = L.map(mapDivRef.current, {
          zoomControl: true,
          scrollWheelZoom: false,
        }).setView([pickup.lat, pickup.lng], 11);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap",
          maxZoom: 18,
        }).addTo(map);

        mapInstanceRef.current = map;
        layerGroupRef.current = L.layerGroup().addTo(map);
      }

      const map = mapInstanceRef.current;
      const group = layerGroupRef.current!;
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

    return () => {
      mounted = false;
    };
  }, [pickup.lat, pickup.lng, pickup.label, dropoff.lat, dropoff.lng, dropoff.label, route]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        layerGroupRef.current = null;
      }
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
              ? `${route.distanceKm} km · ~${route.durationMin} min`
              : "Live route preview"}
        </span>
      </div>
    </div>
  );
}
