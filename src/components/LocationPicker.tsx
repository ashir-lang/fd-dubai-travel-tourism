import { useEffect, useRef, useState } from "react";
import { Loader2, MapPin, Plane } from "lucide-react";
import {
  POPULAR_UAE_PLACES,
  isGooglePlacesConfigured,
  resolveGooglePlaceCoords,
  searchUaePlaces,
  type PlaceSuggestion,
} from "@/lib/location-pricing";

export function LocationPicker({
  name,
  value,
  placeholder,
  error,
  icon,
  onChangeText,
  onSelectPlace,
}: {
  name: string;
  value: string;
  placeholder: string;
  error?: string | undefined;
  icon: React.ReactNode;
  onChangeText: (text: string) => void;
  onSelectPlace: (place: PlaceSuggestion) => void;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<PlaceSuggestion[]>(POPULAR_UAE_PLACES);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    if (!open) return;
    const trimmed = value.trim();
    if (trimmed.length < 2) {
      setItems(POPULAR_UAE_PLACES);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const timer = window.setTimeout(() => {
      void searchUaePlaces(trimmed).then((results) => {
        if (!cancelled) {
          setItems(results);
          setLoading(false);
        }
      });
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [value, open]);

  return (
    <div ref={containerRef} className="relative">
      <div className={`relative ${error ? "[&_input]:border-[#c0392b]" : ""}`}>
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#1f8a5b]">
          {icon}
        </span>
        <input
          name={name}
          required
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChangeText(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          maxLength={160}
          autoComplete="off"
          className="w-full min-h-[48px] rounded-xl border border-[#cfe0e6] bg-white py-3 pl-11 pr-9 text-base text-[#13292e] outline-hidden transition placeholder:text-[#9aabb0] focus:border-[#1f8a5b] focus:ring-3 focus:ring-[#1f8a5b]/15"
        />
        {loading && (
          <Loader2 className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#185b78]" />
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-[#185b78]/15 bg-white shadow-[0_18px_44px_rgba(19,41,46,.16)]">
          <div className="flex items-center justify-between border-b border-[#edf2f4] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#1f8a5b]">
            <span>{value.trim().length < 2 ? "Popular in the UAE" : "Search Results"}</span>
            <span className="text-[#7b8d93] normal-case tracking-normal font-medium">Airports · districts</span>
          </div>
          <ul className="max-h-64 overflow-y-auto py-1">
            {items.map((place) => (
              <li key={`${place.label}-${place.lat}-${place.lng}`}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setOpen(false);
                    if (place.placeId) {
                      onSelectPlace(place);
                      void resolveGooglePlaceCoords(place).then(onSelectPlace);
                    } else {
                      onSelectPlace(place);
                    }
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-[#f2fbf6]"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#e6f5ed] text-[#1f8a5b]">
                    {place.kind === "airport" ? (
                      <Plane className="h-4 w-4" />
                    ) : (
                      <MapPin className="h-4 w-4" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-[#13292e]">
                      {place.label}
                    </span>
                    <span className="block truncate text-xs text-[#68777b]">{place.sublabel}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-[#edf2f4] bg-[#f9fbfb] px-4 py-2 text-[11px] text-[#7b8d93]">
            <span>
              {isGooglePlacesConfigured() ? (
                <>
                  Powered by <strong className="font-semibold text-[#185b78]">Google</strong>
                </>
              ) : (
                "OpenStreetMap · Live lookup"
              )}
            </span>
            <span>Airports · hotels · streets</span>
          </div>
        </div>
      )}
    </div>
  );
}
