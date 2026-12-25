import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Briefcase,
  Bus,
  Car,
  Check,
  ChevronRight,
  Gem,
  MessageCircle,
  Search,
  Settings2,
  Star,
  Users,
  X,
  Zap,
} from "lucide-react";
import { cars, wa, type Car as CarType } from "@/lib/cars";
import { useReveal } from "@/components/site";
import { buildPageMeta } from "@/lib/seo";
import { useCurrency } from "@/context/CurrencyContext";
import { FEATURED_CAR_SLUGS, getCarBookingQuote } from "@/lib/booking";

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

/* ─── Types ─── */
type VehicleClass = "Executive" | "First Class" | "VIP";
type VehicleType = "Sedan" | "SUV" | "Van" | "Supercar";

function getVehicleClass(car: CarType): VehicleClass {
  const c = car.category.toLowerCase();
  if (
    c.includes("ultra") ||
    c.includes("supercar") ||
    c.includes("grand tourer") ||
    c.includes("convertible") ||
    c.includes("sports") ||
    c.includes("super suv")
  )
    return "VIP";
  if (
    c.includes("vip") ||
    c.includes("luxury") ||
    c.includes("electric") ||
    c.includes("chauffeur") ||
    c.includes("desert")
  )
    return "First Class";
  return "Executive";
}

function getVehicleType(car: CarType): VehicleType {
  const c = car.category.toLowerCase();
  if (c.includes("van") || c.includes("mpv") || c.includes("coach") || c.includes("group"))
    return "Van";
  if (c.includes("suv") || c.includes("cruiser") || c.includes("patrol")) return "SUV";
  if (
    c.includes("supercar") ||
    c.includes("grand tourer") ||
    c.includes("convertible") ||
    c.includes("sports")
  )
    return "Supercar";
  return "Sedan";
}

function getLuggage(car: CarType) {
  return car.seats >= 10 ? 20 : car.seats >= 7 ? 6 : car.seats >= 4 ? 3 : 2;
}

/* ─── Filters ─── */
interface Filters {
  classes: Set<VehicleClass>;
  types: Set<VehicleType>;
  minSeats: number | null;
  minLuggage: number | null;
}
const EMPTY: Filters = {
  classes: new Set(),
  types: new Set(),
  minSeats: null,
  minLuggage: null,
};

function countF(f: Filters) {
  return (
    f.classes.size + f.types.size + (f.minSeats ? 1 : 0) + (f.minLuggage ? 1 : 0)
  );
}

function passes(car: CarType, f: Filters, q: string) {
  if (q) {
    const s = q.toLowerCase();
    if (
      !car.brand.toLowerCase().includes(s) &&
      !car.name.toLowerCase().includes(s) &&
      !car.category.toLowerCase().includes(s) &&
      !car.tagline.toLowerCase().includes(s)
    )
      return false;
  }
  if (f.classes.size > 0 && !f.classes.has(getVehicleClass(car))) return false;
  if (f.types.size > 0 && !f.types.has(getVehicleType(car))) return false;
  if (f.minSeats !== null && car.seats < f.minSeats) return false;
  if (f.minLuggage !== null && getLuggage(car) < f.minLuggage) return false;
  return true;
}

/* ─── Top 5 order ─── */
const TOP_SLUGS: string[] = [...FEATURED_CAR_SLUGS];

function sortCars(list: CarType[]): CarType[] {
  return [...list].sort((a, b) => {
    const ai = TOP_SLUGS.indexOf(a.slug);
    const bi = TOP_SLUGS.indexOf(b.slug);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return 0;
  });
}

/* ════════════════════════════════════════════
   Filter Modal
════════════════════════════════════════════ */
function FilterModal({
  filters,
  onChange,
  onClose,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  onClose: () => void;
}) {
  const [local, setLocal] = useState<Filters>({
    classes: new Set(filters.classes),
    types: new Set(filters.types),
    minSeats: filters.minSeats,
    minLuggage: filters.minLuggage,
  });

  function toggle<T>(set: Set<T>, v: T): Set<T> {
    const n = new Set(set);
    n.has(v) ? n.delete(v) : n.add(v);
    return n;
  }

  const matches = useMemo(() => cars.filter((c) => passes(c, local, "")).length, [local]);
  const count = countF(local);

  const Chip = ({
    active,
    onClick,
    children,
  }: {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2.5 text-[13px] font-semibold transition select-none ${
        active
          ? "border-[#1f8a5b] bg-[#f0fbf5] text-[#1f8a5b]"
          : "border-[#dde8ec] bg-white text-[#13292e] hover:border-[#1f8a5b]/50"
      }`}
    >
      {active && <Check className="h-3.5 w-3.5 shrink-0" />}
      {children}
    </button>
  );

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-[300] bg-black/40 backdrop-blur-[2px]" onClick={onClose} />

      {/* Modal — centred on all sizes */}
      <div className="fixed inset-0 z-[301] flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          className="flex max-h-[min(90dvh,620px)] w-full max-w-[440px] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-start justify-between px-5 pb-3 pt-5">
            <div>
              <h2 className="text-[18px] font-bold text-[#13292e]">Filters</h2>
              {count > 0 && (
                <p className="text-xs text-[#7b9099]">
                  {count} filter{count !== 1 ? "s" : ""} selected
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="grid h-8 w-8 place-items-center rounded-full border border-[#dde8ec] text-[#53666d] hover:bg-[#f4f7f8]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="h-px bg-[#edf2f4]" />

          {/* Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
            {/* Vehicle class */}
            <div>
              <p className="mb-2 text-[13px] font-bold text-[#13292e]">Vehicle class</p>
              <div className="flex gap-2">
                {(["Executive", "First Class", "VIP"] as VehicleClass[]).map((cls) => (
                  <Chip
                    key={cls}
                    active={local.classes.has(cls)}
                    onClick={() => setLocal({ ...local, classes: toggle(local.classes, cls) })}
                  >
                    {cls}
                  </Chip>
                ))}
              </div>
            </div>

            {/* Vehicle type */}
            <div>
              <p className="mb-2 text-[13px] font-bold text-[#13292e]">Vehicle type</p>
              <div className="flex gap-2">
                {(
                  [
                    ["Sedan", <Car key="c" className="h-3.5 w-3.5" />],
                    ["SUV", <Zap key="z" className="h-3.5 w-3.5" />],
                    ["Van", <Bus key="b" className="h-3.5 w-3.5" />],
                    ["Supercar", <Gem key="g" className="h-3.5 w-3.5" />],
                  ] as [VehicleType, React.ReactNode][]
                ).map(([t, icon]) => (
                  <Chip
                    key={t}
                    active={local.types.has(t)}
                    onClick={() => setLocal({ ...local, types: toggle(local.types, t) })}
                  >
                    {icon} {t}
                  </Chip>
                ))}
              </div>
            </div>

            {/* Passenger capacity */}
            <div>
              <p className="mb-0.5 text-[13px] font-bold text-[#13292e]">Passenger capacity</p>
              <p className="mb-2 text-xs text-[#7b9099]">Minimum space required.</p>
              <div className="flex gap-2">
                {(
                  [
                    [5, "5+ passengers"],
                    [6, "6+ passengers"],
                  ] as [number, string][]
                ).map(([n, label]) => (
                  <Chip
                    key={n}
                    active={local.minSeats === n}
                    onClick={() =>
                      setLocal({ ...local, minSeats: local.minSeats === n ? null : n })
                    }
                  >
                    <Users className="h-3.5 w-3.5 shrink-0" /> {label}
                  </Chip>
                ))}
              </div>
            </div>

            {/* Luggage capacity */}
            <div>
              <p className="mb-0.5 text-[13px] font-bold text-[#13292e]">Luggage capacity</p>
              <p className="mb-2 text-xs text-[#7b9099]">Minimum space required.</p>
              <div className="flex gap-2">
                {(
                  [
                    [4, "4+ suitcases"],
                    [8, "8+ suitcases"],
                  ] as [number, string][]
                ).map(([n, label]) => (
                  <Chip
                    key={n}
                    active={local.minLuggage === n}
                    onClick={() =>
                      setLocal({ ...local, minLuggage: local.minLuggage === n ? null : n })
                    }
                  >
                    <Briefcase className="h-3.5 w-3.5 shrink-0" /> {label}
                  </Chip>
                ))}
              </div>
            </div>

            {/* No match warning */}
            {matches === 0 && (
              <div className="flex items-start gap-2 rounded-xl border border-[#f6d860] bg-[#fffbea] px-3 py-2.5 text-xs text-[#7a5a14]">
                <span>⚠️</span>
                <div>
                  <p className="font-bold">No vehicles match these filters</p>
                  <p className="mt-0.5 text-[#9a7a34]">
                    Change a capacity or body type, or clear all to see the full fleet.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="h-px bg-[#edf2f4]" />

          {/* Footer */}
          <div className="flex items-center justify-between gap-3 px-5 py-4">
            <button
              type="button"
              onClick={() =>
                setLocal({ classes: new Set(), types: new Set(), minSeats: null, minLuggage: null })
              }
              className="shrink-0 text-sm font-semibold text-[#13292e] underline underline-offset-2"
            >
              Clear all
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(local);
                onClose();
              }}
              disabled={matches === 0}
              className="flex-1 rounded-full bg-[#13292e] py-3 text-sm font-bold text-white transition hover:bg-[#185b78] disabled:cursor-not-allowed disabled:bg-[#b9c7cb]"
            >
              {matches === 0
                ? "No vehicles match"
                : `Show ${matches} vehicle${matches !== 1 ? "s" : ""}`}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ════════════════════════════════════════════
   Car Row — horizontal like screenshot
════════════════════════════════════════════ */
function CarRow({ car, isTop }: { car: CarType; isTop: boolean }) {
  const { fmt } = useCurrency();
  const quote = getCarBookingQuote(car, "Airport transfer");
  const cls = getVehicleClass(car);
  const type = getVehicleType(car);
  const lug = getLuggage(car);

  const clsColor =
    cls === "VIP"
      ? "bg-[#fbf4e4] text-[#8a6316] border-[#e8d08a]"
      : cls === "First Class"
        ? "bg-[#edf4f5] text-[#185b78] border-[#b8d4de]"
        : "bg-[#f4f4f4] text-[#53666d] border-[#dde0e3]";

  const whatsappMsg = `Hello LIMOVIA TOURISM 👋\n\n🚘 I'm interested in booking the ${car.brand} ${car.name} (${car.category}).\n\nPlease share availability and pricing. Thank you!`;

  return (
    <div className="group flex overflow-hidden rounded-2xl border border-[#e3ecf0] bg-white transition hover:border-[#185b78]/40 hover:shadow-[0_8px_28px_rgba(24,91,120,.11)]">
      {/* Image */}
      <div className="relative w-[108px] shrink-0 overflow-hidden bg-[#edf4f5] sm:w-[160px] md:w-[190px]">
        <img
          src={car.image}
          alt={`${car.brand} ${car.name}`}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {isTop && (
          <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full bg-[#d7b66a] px-1.5 py-0.5 text-[8px] font-bold text-[#13292e]">
            <Star className="h-2.5 w-2.5 fill-current" /> TOP
          </span>
        )}
      </div>

      {/* Middle: details */}
      <div className="flex flex-1 flex-col justify-center gap-1.5 min-w-0 px-3 py-3 sm:px-4 sm:py-4">
        {/* Class + type badges */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${clsColor}`}>
            {cls}
          </span>
          <span className="rounded-full border border-[#e3ecf0] bg-[#f8fafc] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#53666d]">
            {type}
          </span>
        </div>

        {/* Brand + name */}
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#b88424]">
            {car.brand}
          </span>
          <h3 className="text-[15px] font-bold leading-tight text-[#13292e] sm:text-base">
            {car.name}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-[#68777b] sm:text-xs">{car.tagline}</p>
        </div>

        {/* Specs */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#53666d] sm:text-xs">
          <span className="flex items-center gap-1 font-semibold text-[#13292e]">
            <Users className="h-3 w-3 text-[#185b78]" /> {car.seats} seats
          </span>
          <span className="flex items-center gap-1">
            <Briefcase className="h-3 w-3 text-[#185b78]" /> {lug} bags
          </span>
        </div>

        {/* Payment methods */}
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f7f8] px-2 py-0.5 text-[9px] font-bold text-[#53666d]">
            💵 Cash
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f7f8] px-2 py-0.5 text-[9px] font-bold text-[#53666d]">
            🏦 Bank Transfer
          </span>
        </div>
      </div>

      {/* Right: price + actions */}
      <div className="flex shrink-0 flex-col items-end justify-center gap-2 border-l border-[#edf2f4] bg-[#fafcfd] px-3 py-3 text-right sm:px-4 sm:py-4">
        <div>
          <div className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#7b9099]">From</div>
          <div className="text-sm font-extrabold text-[#185b78] sm:text-[15px]">
            {fmt(quote.priceAed)}
          </div>
          <div className="text-[9px] text-[#7b9099]">All fees incl.</div>
        </div>

        {/* Action buttons stacked */}
        <div className="flex flex-col gap-1.5 w-full">
          <Link
            to="/book"
            search={{ car: car.slug }}
            className="inline-flex items-center justify-center gap-1 rounded-full bg-[#185b78] px-3 py-1.5 text-[11px] font-bold text-white transition group-hover:bg-[#2a91ad]"
          >
            Book <ChevronRight className="h-3 w-3" />
          </Link>
          <a
            href={`https://wa.me/971545243668?text=${encodeURIComponent(whatsappMsg)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1 rounded-full border border-[#1f8a5b]/30 bg-[#f0fbf5] px-3 py-1.5 text-[11px] font-bold text-[#1f8a5b] transition hover:bg-[#dff3e7]"
          >
            <MessageCircle className="h-3 w-3" /> Chat
          </a>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   Main Fleet Page
════════════════════════════════════════════ */
function Fleet() {
  useReveal();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeClass, setActiveClass] = useState<"All" | VehicleClass>("All");

  const handlePill = (cls: "All" | VehicleClass) => {
    setActiveClass(cls);
    setFilters((f) => ({
      ...f,
      classes: cls === "All" ? new Set() : new Set([cls]),
    }));
  };

  const filterCount = countF(filters);

  const CLASS_DESC: Record<VehicleClass, string> = {
    Executive: "Comfortable, professional chauffeur vehicles",
    "First Class": "Premium luxury with elevated comfort",
    VIP: "Ultra-exclusive supercars & flagship models",
  };

  /* Build display list */
  const isAllView = filters.classes.size === 0 && filters.types.size === 0 && !filters.minSeats && !filters.minLuggage && !search;

  const flatList = useMemo(() => {
    if (!isAllView) return [];
    return sortCars(cars.filter((c) => passes(c, filters, search)));
  }, [filters, search, isAllView]);

  const sections = useMemo(() => {
    if (isAllView) return [];
    const matched = cars.filter((c) => passes(c, filters, search));
    const order: VehicleClass[] =
      filters.classes.size > 0
        ? (["Executive", "First Class", "VIP"] as VehicleClass[]).filter((c) =>
            filters.classes.has(c),
          )
        : ["Executive", "First Class", "VIP"];
    return order
      .map((cls) => ({
        cls,
        list: sortCars(matched.filter((c) => getVehicleClass(c) === cls)),
      }))
      .filter((s) => s.list.length > 0);
  }, [filters, search, isAllView]);

  const totalMatches = isAllView
    ? flatList.length
    : sections.reduce((s, g) => s + g.list.length, 0);

  return (
    <section className="mx-auto max-w-3xl px-4 pb-24 pt-28 md:px-6 md:pt-36">
      {/* Heading */}
      <div className="eyebrow animate-reveal">The Collection</div>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <h1 className="animate-reveal text-4xl md:text-6xl">Our Fleet</h1>
        <p className="text-sm text-[#68777b]">
          {cars.length} vehicles · Dubai &amp; Abu Dhabi
        </p>
      </div>

      {/* ── Filter + search ── */}
      <div className="mt-5 space-y-3">
        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Filters button */}
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold transition ${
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

          {/* Class pills */}
          {(["All", "Executive", "First Class", "VIP"] as const).map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => handlePill(cls)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                activeClass === cls
                  ? "border-[#13292e] bg-[#13292e] text-white"
                  : "border-[#d3e2e7] bg-white text-[#13292e] hover:border-[#185b78]"
              }`}
            >
              {cls}
            </button>
          ))}

          {filterCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setFilters(EMPTY);
                setActiveClass("All");
              }}
              className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-2 text-xs font-bold text-red-500 hover:bg-red-50"
            >
              <X className="h-3 w-3" /> Clear
            </button>
          )}
        </div>

        {/* Search */}
        <div className="flex items-center gap-2.5 rounded-xl border border-[#d3e2e7] bg-white px-4 py-2.5 shadow-sm focus-within:border-[#185b78] focus-within:ring-2 focus-within:ring-[#185b78]/10">
          <Search className="h-4 w-4 shrink-0 text-[#7b9099]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brand, model, category…"
            className="w-full bg-transparent text-sm text-[#13292e] outline-none placeholder:text-[#9aabb0]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="shrink-0 text-[#7b9099] hover:text-[#13292e]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      {(search || filterCount > 0) && (
        <p className="mt-2 text-xs text-[#7b9099]">
          {totalMatches === 0 ? "No vehicles match." : `${totalMatches} vehicle${totalMatches !== 1 ? "s" : ""} found`}
          {search && (
            <>
              {" "}
              for "<strong className="text-[#13292e]">{search}</strong>"
            </>
          )}
        </p>
      )}

      {/* Payment info strip */}
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-[#e3ecf0] bg-[#f8fafc] px-4 py-2.5">
        <span className="text-xs font-bold text-[#53666d]">Payment accepted:</span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#e3ecf0] px-3 py-1 text-xs font-semibold text-[#13292e] shadow-sm">
          💵 Cash
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#e3ecf0] px-3 py-1 text-xs font-semibold text-[#13292e] shadow-sm">
          🏦 Bank Transfer
        </span>
        <span className="ml-auto text-[10px] text-[#7b9099]">All prices in {" "}
          <strong className="text-[#185b78]">AED</strong> · inclusive of all fees
        </span>
      </div>

      {/* Empty state */}
      {totalMatches === 0 && (
        <div className="mt-8 rounded-2xl border border-[#f6d860] bg-[#fbf8ea] p-8 text-center">
          <p className="font-bold text-[#7a5a14]">No vehicles match your filters</p>
          <p className="mt-1 text-xs text-[#7b9099]">
            Try adjusting filters or clearing the search.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilters(EMPTY);
              setSearch("");
              setActiveClass("All");
            }}
            className="mt-4 rounded-full bg-[#13292e] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#185b78]"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* ── ALL view: flat sorted list, top 5 first ── */}
      {isAllView && flatList.length > 0 && (
        <div className="mt-4 space-y-3">
          {flatList.map((car) => (
            <CarRow key={car.slug} car={car} isTop={TOP_SLUGS.includes(car.slug)} />
          ))}
        </div>
      )}

      {/* ── Filtered view: sectioned ── */}
      {!isAllView &&
        sections.map(({ cls, list }) => (
          <div key={cls} className="mt-8">
            <div className="mb-3 flex items-center gap-2.5">
              <span
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs ${
                  cls === "VIP"
                    ? "bg-[#fbf4e4] text-[#8a6316]"
                    : cls === "First Class"
                      ? "bg-[#edf4f5] text-[#185b78]"
                      : "bg-[#f4f4f4] text-[#53666d]"
                }`}
              >
                {cls === "VIP" ? "👑" : cls === "First Class" ? "⭐" : "✦"}
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#13292e]">{cls}</h2>
                <p className="text-xs text-[#7b9099]">
                  {CLASS_DESC[cls]} · {list.length} vehicle{list.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
            <div className="mb-5 h-px bg-gradient-to-r from-[#e3ecf0] via-[#d7b66a]/30 to-transparent" />
            <div className="space-y-3">
              {list.map((car) => (
                <CarRow key={car.slug} car={car} isTop={TOP_SLUGS.includes(car.slug)} />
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
            setActiveClass(f.classes.size === 1 ? [...f.classes][0]! : "All");
          }}
          onClose={() => setModalOpen(false)}
        />
      )}
    </section>
  );
}
