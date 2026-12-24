import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Bus,
  Car,
  Check,
  ChevronRight,
  Gem,
  Search,
  Settings2,
  Users,
  X,
  Briefcase,
  Zap,
} from "lucide-react";
import { cars, type Car as CarType } from "@/lib/cars";
import { useReveal, useReveal as _useReveal } from "@/components/site";
import { buildPageMeta } from "@/lib/seo";
import { useCurrency } from "@/context/CurrencyContext";
import { getCarBookingQuote } from "@/lib/booking";

export const Route = createFileRoute("/fleet/")({
  head: () =>
    buildPageMeta({
      title: "Luxury Chauffeur Fleet in Dubai & Abu Dhabi",
      description:
        "Explore the premium fleet of chauffeur-driven luxury vehicles for airport transfers, executive travel, business trips and private tours in Dubai and Abu Dhabi.",
      path: "/fleet",
      image: "/og-image.png",
      noIndex: false,
      keywords: [
        "Dubai luxury chauffeur fleet",
        "Mercedes V-Class Dubai chauffeur",
        "Cadillac Escalade airport transfer Dubai",
        "Mercedes S-Class with driver Dubai",
        "VIP SUV rental with driver UAE",
      ],
    }),
  component: Fleet,
});

/* ─────────────────────────────────────────────
   Classification helpers
───────────────────────────────────────────── */

type VehicleClass = "Executive" | "First Class" | "VIP";
type VehicleType  = "Sedan" | "SUV" | "Van" | "Supercar";

function getVehicleClass(car: CarType): VehicleClass {
  const cat = car.category.toLowerCase();
  if (
    cat.includes("ultra") ||
    cat.includes("super luxury") ||
    cat.includes("supercar") ||
    cat.includes("grand tourer") ||
    cat.includes("convertible") ||
    cat.includes("sports")
  ) return "VIP";
  if (
    cat.includes("vip") ||
    cat.includes("luxury") ||
    cat.includes("electric") ||
    cat.includes("chauffeur") ||
    cat.includes("desert")
  ) return "First Class";
  return "Executive";
}

function getVehicleType(car: CarType): VehicleType {
  const cat = car.category.toLowerCase();
  if (cat.includes("van") || cat.includes("mpv") || cat.includes("coach") || cat.includes("group")) return "Van";
  if (cat.includes("suv") || cat.includes("cruiser") || cat.includes("patrol")) return "SUV";
  if (cat.includes("supercar") || cat.includes("grand tourer") || cat.includes("convertible") || cat.includes("sports")) return "Supercar";
  return "Sedan";
}

const CLASS_ORDER: VehicleClass[] = ["Executive", "First Class", "VIP"];
const CLASS_DESC: Record<VehicleClass, string> = {
  Executive: "Comfortable, professional chauffeur vehicles",
  "First Class": "Premium luxury with elevated comfort",
  VIP:          "Ultra-exclusive supercars & flagship models",
};

/* ─────────────────────────────────────────────
   Filter state
───────────────────────────────────────────── */
interface Filters {
  classes:    Set<VehicleClass>;
  types:      Set<VehicleType>;
  minSeats:   number | null;   // 5 or 6
  minLuggage: number | null;   // 4 or 8
}

const EMPTY_FILTERS: Filters = {
  classes:    new Set(),
  types:      new Set(),
  minSeats:   null,
  minLuggage: null,
};

function countFilters(f: Filters) {
  return f.classes.size + f.types.size + (f.minSeats ? 1 : 0) + (f.minLuggage ? 1 : 0);
}

function passesFilter(car: CarType, f: Filters, search: string): boolean {
  if (search.trim()) {
    const q = search.toLowerCase();
    if (
      !car.brand.toLowerCase().includes(q) &&
      !car.name.toLowerCase().includes(q) &&
      !car.category.toLowerCase().includes(q) &&
      !car.tagline.toLowerCase().includes(q)
    ) return false;
  }
  if (f.classes.size > 0 && !f.classes.has(getVehicleClass(car))) return false;
  if (f.types.size  > 0 && !f.types.has(getVehicleType(car))) return false;
  if (f.minSeats    !== null && car.seats < f.minSeats) return false;
  if (f.minLuggage  !== null) {
    // Estimate luggage from seats
    const lug = car.seats >= 10 ? 20 : car.seats >= 7 ? 6 : car.seats >= 4 ? 3 : 2;
    if (lug < f.minLuggage) return false;
  }
  return true;
}

/* ─────────────────────────────────────────────
   Filter Modal
───────────────────────────────────────────── */
function FilterModal({
  filters,
  onChange,
  onClose,
  totalMatches,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  onClose: () => void;
  totalMatches: number;
}) {
  const [local, setLocal] = useState<Filters>({
    classes:    new Set(filters.classes),
    types:      new Set(filters.types),
    minSeats:   filters.minSeats,
    minLuggage: filters.minLuggage,
  });

  const count = countFilters(local);

  function toggleSet<T>(set: Set<T>, val: T): Set<T> {
    const next = new Set(set);
    next.has(val) ? next.delete(val) : next.add(val);
    return next;
  }

  const apply = () => { onChange(local); onClose(); };
  const clear  = () => setLocal({ classes: new Set(), types: new Set(), minSeats: null, minLuggage: null });

  const localMatches = useMemo(
    () => cars.filter((c) => passesFilter(c, local, "")).length,
    [local],
  );

  const ChipToggle = ({
    active, onClick, children,
  }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
        active
          ? "border-[#1f8a5b] bg-[#f0fbf5] text-[#1f8a5b]"
          : "border-[#e3ecf0] bg-white text-[#13292e] hover:border-[#1f8a5b]/40"
      }`}
    >
      {active && <Check className="h-3.5 w-3.5 shrink-0" />}
      {children}
    </button>
  );

  return (
    <>
      <div className="fixed inset-0 z-[300] bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-x-3 bottom-3 top-3 z-[301] mx-auto flex max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-2xl sm:inset-x-auto sm:left-1/2 sm:top-1/2 sm:h-auto sm:max-h-[90vh] sm:w-full sm:-translate-x-1/2 sm:-translate-y-1/2">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#e8f0f2] px-5 py-4">
          <div>
            <h2 className="text-xl font-bold text-[#13292e]">Filters</h2>
            {count > 0 && <p className="mt-0.5 text-xs text-[#7b9099]">{count} filter{count !== 1 ? "s" : ""} selected</p>}
          </div>
          <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full border border-[#e3ecf0] text-[#53666d] hover:bg-[#f4f7f8]">
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">

          {/* Vehicle class */}
          <div>
            <p className="mb-2.5 text-sm font-bold text-[#13292e]">Vehicle class</p>
            <div className="flex gap-2">
              {(["Executive", "First Class", "VIP"] as VehicleClass[]).map((cls) => (
                <ChipToggle
                  key={cls}
                  active={local.classes.has(cls)}
                  onClick={() => setLocal({ ...local, classes: toggleSet(local.classes, cls) })}
                >
                  {cls}
                </ChipToggle>
              ))}
            </div>
          </div>

          {/* Vehicle type */}
          <div>
            <p className="mb-2.5 text-sm font-bold text-[#13292e]">Vehicle type</p>
            <div className="flex gap-2">
              {([
                ["Sedan",    <Car className="h-3.5 w-3.5" />],
                ["SUV",      <Zap className="h-3.5 w-3.5" />],
                ["Van",      <Bus className="h-3.5 w-3.5" />],
                ["Supercar", <Gem className="h-3.5 w-3.5" />],
              ] as [VehicleType, React.ReactNode][]).map(([type, icon]) => (
                <ChipToggle
                  key={type}
                  active={local.types.has(type)}
                  onClick={() => setLocal({ ...local, types: toggleSet(local.types, type) })}
                >
                  {icon} {type}
                </ChipToggle>
              ))}
            </div>
          </div>

          {/* Passenger capacity */}
          <div>
            <p className="mb-0.5 text-sm font-bold text-[#13292e]">Passenger capacity</p>
            <p className="mb-2.5 text-xs text-[#7b9099]">Minimum space required.</p>
            <div className="flex gap-2">
              {([
                [5,  <><Users className="h-3.5 w-3.5" /> 5+ passengers</>],
                [6,  <><Users className="h-3.5 w-3.5" /> 6+ passengers</>],
              ] as [number, React.ReactNode][]).map(([n, label]) => (
                <ChipToggle
                  key={n}
                  active={local.minSeats === n}
                  onClick={() => setLocal({ ...local, minSeats: local.minSeats === n ? null : n })}
                >
                  {label}
                </ChipToggle>
              ))}
            </div>
          </div>

          {/* Luggage capacity */}
          <div>
            <p className="mb-0.5 text-sm font-bold text-[#13292e]">Luggage capacity</p>
            <p className="mb-2.5 text-xs text-[#7b9099]">Minimum space required.</p>
            <div className="flex gap-2">
              {([
                [4, <><Briefcase className="h-3.5 w-3.5" /> 4+ suitcases</>],
                [8, <><Briefcase className="h-3.5 w-3.5" /> 8+ suitcases</>],
              ] as [number, React.ReactNode][]).map(([n, label]) => (
                <ChipToggle
                  key={n}
                  active={local.minLuggage === n}
                  onClick={() => setLocal({ ...local, minLuggage: local.minLuggage === n ? null : n })}
                >
                  {label}
                </ChipToggle>
              ))}
            </div>
          </div>

          {/* No match warning */}
          {localMatches === 0 && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#f6d860] bg-[#fbf8ea] px-3.5 py-3 text-xs text-[#7a5a14]">
              <span className="mt-0.5 text-sm">⚠️</span>
              <div>
                <p className="font-bold">No vehicles match these filters</p>
                <p className="mt-0.5">Change a capacity or body type, or clear all to see the full fleet.</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[#e8f0f2] px-5 py-4">
          <button type="button" onClick={clear} className="text-sm font-semibold text-[#13292e] underline underline-offset-2">
            Clear all
          </button>
          <button
            type="button"
            onClick={apply}
            disabled={localMatches === 0}
            className="flex-1 rounded-full bg-[#13292e] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#185b78] disabled:cursor-not-allowed disabled:bg-[#b9c7cb]"
          >
            {localMatches === 0 ? "No vehicles match these filters" : `Show ${localMatches} vehicle${localMatches !== 1 ? "s" : ""}`}
          </button>
        </div>
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────
   Car Card
───────────────────────────────────────────── */
function FleetCard({ car }: { car: CarType }) {
  const { fmt } = useCurrency();
  const quote = getCarBookingQuote(car, "Airport transfer");
  const cls = getVehicleClass(car);
  const clsBg =
    cls === "VIP" ? "bg-[#fbf4e4] text-[#8a6316]"
    : cls === "First Class" ? "bg-[#edf4f5] text-[#185b78]"
    : "bg-[#f4f4f4] text-[#53666d]";

  return (
    <Link
      to="/book"
      search={{ car: car.slug }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#e3ecf0] bg-white shadow-sm transition hover:-translate-y-1 hover:border-[#185b78]/40 hover:shadow-[0_12px_30px_rgba(24,91,120,.13)]"
    >
      {/* Image */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#edf4f5]">
        <img
          src={car.image}
          alt={`${car.brand} ${car.name}`}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${clsBg}`}>
          {cls}
        </span>
        <span className="absolute right-2.5 top-2.5 rounded-full border border-white/30 bg-white/85 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[#185b78] backdrop-blur-sm">
          {car.category}
        </span>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-3.5">
        <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#b88424]">{car.brand}</div>
        <h3 className="mt-0.5 text-base font-bold leading-tight text-[#13292e]">{car.name}</h3>
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#68777b]">{car.tagline}</p>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#53666d]">
          <span className="flex items-center gap-1 font-semibold text-[#13292e]">
            <Users className="h-3 w-3 text-[#185b78]" /> {car.seats} seats
          </span>
          <span>{car.hp} HP</span>
          {car.speed !== "—" && <span>0–100 in {car.speed}</span>}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#f0f4f6] pt-3">
          <div>
            <div className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#7b9099]">From</div>
            <div className="text-sm font-extrabold text-[#185b78]">{fmt(quote.priceAed)}</div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#185b78] px-3 py-1.5 text-[11px] font-bold text-white transition group-hover:bg-[#2a91ad]">
            Book <ChevronRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

/* ─────────────────────────────────────────────
   Main Fleet page
───────────────────────────────────────────── */
function Fleet() {
  useReveal();
  const [search,      setSearch]      = useState("");
  const [filters,     setFilters]     = useState<Filters>(EMPTY_FILTERS);
  const [modalOpen,   setModalOpen]   = useState(false);
  const [activeClass, setActiveClass] = useState<"All" | VehicleClass>("All");

  /* Quick-class pill also updates filters */
  const handleClassPill = (cls: "All" | VehicleClass) => {
    setActiveClass(cls);
    if (cls === "All") {
      setFilters((f) => ({ ...f, classes: new Set() }));
    } else {
      setFilters((f) => ({ ...f, classes: new Set([cls]) }));
    }
  };

  const filterCount = countFilters(filters);

  /* Filtered & grouped cars */
  const grouped = useMemo(() => {
    const matched = cars.filter((c) => passesFilter(c, filters, search));
    if (matched.length === 0) return [];

    // If a class filter is active, only show that class section
    const sections: VehicleClass[] =
      filters.classes.size > 0
        ? [...filters.classes].sort((a, b) => CLASS_ORDER.indexOf(a) - CLASS_ORDER.indexOf(b))
        : CLASS_ORDER;

    return sections
      .map((cls) => ({ cls, cars: matched.filter((c) => getVehicleClass(c) === cls) }))
      .filter((g) => g.cars.length > 0);
  }, [filters, search]);

  const totalMatches = grouped.reduce((s, g) => s + g.cars.length, 0);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 pt-28 md:px-6 md:pt-36">
      {/* Page heading */}
      <div className="eyebrow animate-reveal">The Collection</div>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <h1 className="animate-reveal text-4xl md:text-6xl">Our Fleet</h1>
        <p className="text-sm text-[#68777b]">{cars.length} premium vehicles · Dubai &amp; Abu Dhabi</p>
      </div>

      {/* ── Filter bar ── */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {/* Filters button */}
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
            filterCount > 0
              ? "border-[#1f8a5b] bg-[#f0fbf5] text-[#1f8a5b]"
              : "border-[#d3e2e7] bg-white text-[#13292e] hover:border-[#185b78]"
          }`}
        >
          <Settings2 className="h-4 w-4" />
          Filters
          {filterCount > 0 && (
            <span className="grid h-4 w-4 place-items-center rounded-full bg-[#1f8a5b] text-[9px] font-bold text-white">
              {filterCount}
            </span>
          )}
        </button>

        {/* Class quick pills */}
        {(["All", "Executive", "First Class", "VIP"] as const).map((cls) => (
          <button
            key={cls}
            type="button"
            onClick={() => handleClassPill(cls)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              activeClass === cls
                ? "border-[#13292e] bg-[#13292e] text-white"
                : "border-[#d3e2e7] bg-white text-[#13292e] hover:border-[#185b78]"
            }`}
          >
            {cls}
          </button>
        ))}

        {/* Clear filters */}
        {filterCount > 0 && (
          <button
            type="button"
            onClick={() => { setFilters(EMPTY_FILTERS); setActiveClass("All"); }}
            className="ml-1 inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-2 text-xs font-bold text-red-500 hover:bg-red-50"
          >
            <X className="h-3 w-3" /> Clear
          </button>
        )}
      </div>

      {/* ── Search bar ── */}
      <div className="mt-3 flex items-center gap-3 rounded-2xl border border-[#d3e2e7] bg-white px-4 py-2.5 shadow-sm focus-within:border-[#185b78] focus-within:ring-2 focus-within:ring-[#185b78]/10">
        <Search className="h-4 w-4 shrink-0 text-[#7b9099]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by brand, model, category or feature…"
          className="w-full bg-transparent text-sm text-[#13292e] outline-none placeholder:text-[#9aabb0]"
        />
        {search && (
          <button type="button" onClick={() => setSearch("")} className="shrink-0 text-[#7b9099] hover:text-[#13292e]">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* ── Results summary ── */}
      {(search || filterCount > 0) && (
        <p className="mt-3 text-xs text-[#7b9099]">
          {totalMatches === 0 ? "No vehicles match." : `${totalMatches} vehicle${totalMatches !== 1 ? "s" : ""} found`}
          {search && <span> for "<strong className="text-[#13292e]">{search}</strong>"</span>}
        </p>
      )}

      {/* ── Empty state ── */}
      {totalMatches === 0 && (
        <div className="mt-10 rounded-2xl border border-[#f6d860] bg-[#fbf8ea] p-8 text-center">
          <p className="text-sm font-bold text-[#7a5a14]">No vehicles match your filters</p>
          <p className="mt-1 text-xs text-[#7b9099]">Try adjusting your filters or clearing the search.</p>
          <button
            type="button"
            onClick={() => { setFilters(EMPTY_FILTERS); setSearch(""); setActiveClass("All"); }}
            className="mt-4 rounded-full bg-[#13292e] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#185b78]"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* ── Sectioned grid ── */}
      {grouped.map(({ cls, cars: sectionCars }) => (
        <div key={cls} className="mt-10">
          {/* Section header */}
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                    cls === "VIP" ? "bg-[#fbf4e4] text-[#8a6316]"
                    : cls === "First Class" ? "bg-[#edf4f5] text-[#185b78]"
                    : "bg-[#f4f4f4] text-[#53666d]"
                  }`}
                >
                  {cls === "VIP" ? "👑" : cls === "First Class" ? "⭐" : "✦"}
                </span>
                <h2 className="text-xl font-bold text-[#13292e] md:text-2xl">{cls}</h2>
                <span className="rounded-full border border-[#e3ecf0] bg-white px-2.5 py-0.5 text-xs font-bold text-[#53666d]">
                  {sectionCars.length}
                </span>
              </div>
              <p className="mt-0.5 pl-9 text-xs text-[#7b9099]">{CLASS_DESC[cls]}</p>
            </div>
          </div>

          {/* Divider */}
          <div className="mb-5 h-px bg-gradient-to-r from-[#e3ecf0] via-[#d7b66a]/30 to-transparent" />

          {/* Cards grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {sectionCars.map((car) => (
              <FleetCard key={car.slug} car={car} />
            ))}
          </div>
        </div>
      ))}

      {/* Filter Modal */}
      {modalOpen && (
        <FilterModal
          filters={filters}
          onChange={(f) => {
            setFilters(f);
            // Sync class pill
            if (f.classes.size === 1) setActiveClass([...f.classes][0]!);
            else setActiveClass("All");
          }}
          onClose={() => setModalOpen(false)}
          totalMatches={totalMatches}
        />
      )}
    </section>
  );
}
