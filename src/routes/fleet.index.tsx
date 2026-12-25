import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Briefcase,
  Bus,
  Car,
  Check,
  ChevronRight,
  Gem,
  Search,
  Settings2,
  MessageCircle,
  Eye,
  Users,
  X,
  Zap,
} from "lucide-react";
import { cars, waCarWithRates, type Car as CarType } from "@/lib/cars";
import { useReveal } from "@/components/site";
import { buildPageMeta } from "@/lib/seo";
import { useCurrency } from "@/context/CurrencyContext";
import { FEATURED_CAR_SLUGS } from "@/lib/booking";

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

function getLuggage(car: CarType) {
  return car.seats >= 10 ? 20 : car.seats >= 7 ? 6 : car.seats >= 4 ? 3 : 2;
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

/* ─── Filters ─── */
interface Filters {
  classes: Set<VehicleClass>;
  types: Set<VehicleType>;
}
const EMPTY: Filters = { classes: new Set(), types: new Set() };

function countF(f: Filters) {
  return f.classes.size + f.types.size;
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

  return true;
}

/* ─── Top featured order ─── */
const FEATURED_SLUGS: readonly string[] = FEATURED_CAR_SLUGS;

function sortCars(list: CarType[]): CarType[] {
  return [...list].sort((a, b) => {
    const ai = FEATURED_SLUGS.indexOf(a.slug);
    const bi = FEATURED_SLUGS.indexOf(b.slug);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return 0;
  });
}

/* ════════════════════════════════════════════
   Filter Modal — compact, exactly like screenshot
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
  });

  function selectOne<T>(set: Set<T>, value: T): Set<T> {
    return set.has(value) ? new Set() : new Set([value]);
  }

  const matches = useMemo(() => cars.filter((c) => passes(c, local, "")).length, [local]);
  const count = countF(local);

  /* Chip button */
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
      <div className="fixed inset-0 z-300 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Centered dialog on mobile and desktop */}
      <div className="fixed inset-0 z-301 flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fleet-filter-title"
          className="flex max-h-[min(90dvh,680px)] w-full max-w-[440px] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-start justify-between px-5 pb-3 pt-4">
            <div>
              <h2 id="fleet-filter-title" className="text-[18px] font-bold text-[#13292e]">
                Filters
              </h2>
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

          {/* Scrollable body */}
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
            {/* Vehicle class */}
            <div>
              <p className="mb-2 text-[13px] font-bold text-[#13292e]">Vehicle class</p>
              <div className="flex gap-2">
                {(["Executive", "First Class", "VIP"] as VehicleClass[]).map((cls) => (
                  <Chip
                    key={cls}
                    active={local.classes.has(cls)}
                    onClick={() => setLocal({ ...local, classes: selectOne(local.classes, cls) })}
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
                    onClick={() => setLocal({ ...local, types: selectOne(local.types, t) })}
                  >
                    {icon} {t}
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
                    Change your vehicle class or type, or clear all to see the full fleet.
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
              onClick={() => setLocal({ classes: new Set(), types: new Set() })}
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
   Vehicle row
   Car Row — horizontal, like the screenshot
════════════════════════════════════════════ */
function CarRow({ car, featured }: { car: CarType; featured: boolean }) {
  const type = getVehicleType(car);
  const rates = car.rates;
  const price = (amount?: number) => (amount ? `AED ${amount.toLocaleString()}` : "Ask rate");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#d7e2e8] bg-white p-[6px] shadow-[0_12px_30px_rgba(20,35,45,.08)] transition hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(20,35,45,.13)]">
      <Link to="/fleet/$slug" params={{ slug: car.slug }} className="block">
        <div className="relative h-36 overflow-hidden bg-[#f3f5f5] sm:h-[148px]">
          <img
            src={car.image.trim()}
            alt={`${car.brand} ${car.name}`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
          <span className="absolute left-2 top-2 max-w-[calc(100%-1rem)] truncate rounded-full border border-[#dce6eb] bg-white/95 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#28617a] shadow-sm">
            {car.category}
          </span>
          {featured && (
            <span className="absolute bottom-2 right-2 rounded-full bg-[#d7b66a] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-[#13292e]">
              Featured
            </span>
          )}
        </div>
      </Link>

      <div className="mt-3 grid grid-cols-3 gap-1.5 px-2">
        {[
          { label: "Hourly", amount: rates?.hourly },
          { label: "Half day", amount: rates?.halfDay },
          { label: "Full day", amount: rates?.fullDay },
        ].map(({ label, amount }) => (
          <div
            key={label}
            className="flex min-h-[62px] min-w-0 flex-col items-center justify-center rounded-2xl border border-[#d7e2e8] bg-[#fbfcfd] px-0.5 py-2 text-center"
          >
            <div className="w-full whitespace-nowrap text-[clamp(9px,2.6vw,12px)] font-bold leading-4 tracking-[-0.035em] text-[#27373d]">
              {price(amount)}
            </div>
            <div className="mt-0.5 text-[10px] leading-3 text-[#788990] sm:text-[11px]">
              {label}
            </div>
          </div>
        ))}
      </div>

      <div className="px-2 pt-3 text-center">
        <h3 className="min-h-[48px] text-base font-bold leading-6 tracking-tight text-[#202d32] sm:text-[17px]">
          {car.brand} {car.name}
        </h3>
        <p className="mt-0.5 text-xs text-[#788990]">
          {car.seats} seats · {type}
        </p>
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2 px-2 pb-2 pt-4">
        <a
          href={waCarWithRates(car)}
          target="_blank"
          rel="noreferrer"
          onClick={(event) => event.stopPropagation()}
          className="inline-flex min-h-10 items-center justify-center gap-1 rounded-full bg-[#078744] px-2 text-xs font-bold text-white transition hover:bg-[#066f38]"
        >
          <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
        </a>
        <Link
          to="/fleet/$slug"
          params={{ slug: car.slug }}
          className="inline-flex min-h-10 items-center justify-center gap-1 rounded-full bg-[#f0f2f5] px-2 text-xs font-bold text-[#2467a8] transition hover:bg-[#e5eaf0]"
        >
          <Eye className="h-3.5 w-3.5" /> View More
        </Link>
      </div>
    </article>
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
    setFilters((f) => ({ ...f, classes: cls === "All" ? new Set() : new Set([cls]) }));
  };

  const filterCount = countF(filters);

  /* Build display list */
  const { showAll, sections } = useMemo(() => {
    const matched = cars.filter((c) => passes(c, filters, search));
    const isAllView =
      filters.classes.size === 0 && filterCount - filters.classes.size === 0 && !search;

    if (isAllView) {
      // "All" tab: flat sorted list, featured first
      return {
        showAll: true,
        sections: [] as { cls: VehicleClass; list: CarType[] }[],
        flatList: sortCars(matched),
      };
    }

    // Filtered view: group by section
    const order: VehicleClass[] =
      filters.classes.size > 0
        ? (["Executive", "First Class", "VIP"] as VehicleClass[]).filter((c) =>
            filters.classes.has(c),
          )
        : ["Executive", "First Class", "VIP"];

    return {
      showAll: false,
      sections: order
        .map((cls) => ({ cls, list: sortCars(matched.filter((c) => getVehicleClass(c) === cls)) }))
        .filter((s) => s.list.length > 0),
      flatList: [] as CarType[],
    };
  }, [filters, search, filterCount]);

  // Extra extraction for flatList
  const flatList = useMemo(() => {
    if (!showAll) return [];
    return sortCars(cars.filter((c) => passes(c, filters, search)));
  }, [filters, search, showAll]);

  const totalMatches = showAll ? flatList.length : sections.reduce((s, g) => s + g.list.length, 0);

  const CLASS_DESC: Record<VehicleClass, string> = {
    Executive: "Comfortable, professional chauffeur vehicles",
    "First Class": "Premium luxury with elevated comfort",
    VIP: "Ultra-exclusive supercars & flagship models",
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 pt-28 md:px-6 md:pt-36">
      {/* Heading */}
      <div className="eyebrow animate-reveal">The Collection</div>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <h1 className="animate-reveal text-4xl md:text-6xl">Our Fleet</h1>
        <p className="text-sm text-[#68777b]">{cars.length} vehicles · Dubai &amp; Abu Dhabi</p>
      </div>

      {/* ── Filter + search bar ── */}
      <div className="mt-5 space-y-3">
        {/* Row 1: Filters button + class pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold transition ${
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

        {/* Row 2: Search */}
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
          {totalMatches === 0
            ? "No vehicles match."
            : `${totalMatches} vehicle${totalMatches !== 1 ? "s" : ""} found`}
          {search && (
            <>
              {" "}
              for "<strong className="text-[#13292e]">{search}</strong>"
            </>
          )}
        </p>
      )}

      {/* ── Empty state ── */}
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

      {/* ── ALL view: flat sorted list, featured on top ── */}
      {showAll && flatList.length > 0 && (
        <div className="mt-6 grid grid-cols-1 items-stretch gap-4 min-[520px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {flatList.map((car) => (
            <CarRow key={car.slug} car={car} featured={FEATURED_SLUGS.includes(car.slug)} />
          ))}
        </div>
      )}

      {/* ── Filtered view: sectioned ── */}
      {!showAll &&
        sections.map(({ cls, list }) => (
          <div key={cls} className="mt-5 scroll-mt-24">
            {/* Section header */}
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
            <div className="grid grid-cols-1 items-stretch gap-4 min-[520px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {list.map((car) => (
                <CarRow key={car.slug} car={car} featured={FEATURED_SLUGS.includes(car.slug)} />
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
