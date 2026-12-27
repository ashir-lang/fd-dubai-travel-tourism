import { createFileRoute, Link, notFound, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock,
  Cog,
  Gauge,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Users,
  Zap,
} from "lucide-react";
import { cars, TEL, type Car as CarType } from "@/lib/cars";
import { useReveal } from "@/components/site";
import { buildPageMeta, getCarSchema } from "@/lib/seo";
import { useCurrency } from "@/context/CurrencyContext";

export const Route = createFileRoute("/fleet/$slug")({
  loader: ({ params }) => {
    if (params.slug === "lexus-lx600") {
      throw redirect({ to: "/fleet/$slug", params: { slug: "lexus-es-350" }, statusCode: 301 });
    }
    const car = cars.find((c) => c.slug === params.slug);
    if (!car) throw notFound();
    return { car };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return buildPageMeta({ title: "Luxury Vehicle", description: "Luxury chauffeur service.", path: "/fleet" });
    const car = loaderData.car;
    const pageMeta = buildPageMeta({
      title: `${car.brand} ${car.name} — Chauffeur Dubai`,
      description: `${car.brand} ${car.name} chauffeur Dubai. Hourly hire, city-to-city & airport transfers. ${car.seats} seats. Book online or WhatsApp.`,
      path: `/fleet/${car.slug}`,
      image: car.image,
    });
    return {
      ...pageMeta,
      meta: [...pageMeta.meta, { property: "og:type", content: "product" }],
      scripts: [...pageMeta.scripts, { type: "application/ld+json", children: JSON.stringify(getCarSchema(car)) }],
    };
  },
  notFoundComponent: () => (
    <div className="pt-40 text-center">
      <h1 className="text-4xl">Car not found</h1>
      <Link to="/fleet" className="mt-6 inline-block text-[#185b78]">← Back to fleet</Link>
    </div>
  ),
  component: CarPage,
});

/* ─── UAE cities ─── */
const UAE_CITIES = [
  "Dubai International Airport (DXB)",
  "Abu Dhabi International Airport (AUH)",
  "Dubai Downtown / Burj Khalifa",
  "Dubai Marina",
  "Palm Jumeirah",
  "JBR — Jumeirah Beach Residence",
  "Business Bay",
  "DIFC",
  "Al Barsha / Mall of the Emirates",
  "Jumeirah",
  "Deira / Gold Souk",
  "Abu Dhabi City Centre",
  "Yas Island / Ferrari World",
  "Saadiyat Island",
  "Sharjah",
  "Ajman",
  "Ras Al Khaimah",
  "Fujairah",
  "Al Ain",
  "Other (specify in notes)",
];

const INCLUSIONS = [
  "Professional licensed UAE chauffeur",
  "Meet & greet with name board",
  "10 min free waiting (airport: 30 min)",
  "Cold bottled water on board",
  "WiFi & USB charging",
  "Child seat available on request",
  "24/7 live support",
  "Free cancellation up to 24 h before",
];

type ServiceType = "hourly" | "city-to-city";

/* Duration options with label + hours value */
const DURATIONS = [
  { label: "2 hours",   hours: 2  },
  { label: "3 hours",   hours: 3  },
  { label: "4 hours",   hours: 4  },
  { label: "5 hours",   hours: 5  },
  { label: "6 hours",   hours: 6  },
  { label: "7 hours",   hours: 7  },
  { label: "8 hours",   hours: 8  },
  { label: "9 hours",   hours: 9  },
  { label: "10 hours",  hours: 10 },
  { label: "11 hours",  hours: 11 },
  { label: "12 hours",  hours: 12 },
  { label: "Full day",  hours: 0  }, // special — uses fullDay rate
];

/* ─── Booking Panel (3 buttons only: Book, WhatsApp, Call Us) ─── */
function BookingPanel({ car }: { car: CarType }) {
  const { fmt } = useCurrency();
  const navigate = useNavigate();

  const buildWAText = () => {
    const lines = [
      `Hello LIMOVIA TOURISM 👋`,
      ``,
      `🚘 *Booking Request*`,
      `Vehicle: ${car.brand} ${car.name} (${car.category})`,
      `Seats: ${car.seats} passengers`,
      ``,
      `Please confirm availability and pricing. Thank you!`,
    ].join("\n");
    return encodeURIComponent(lines);
  };

  const goToBook = () => {
    void navigate({ to: "/book", search: { car: car.slug } });
  };

  const hasRates = !!(car.rates?.hourly || car.rates?.halfDay || car.rates?.fullDay);

  return (
    <div className="rounded-2xl border border-[#185b78]/15 bg-white shadow-[0_14px_38px_rgba(19,41,46,.08)]">
      {/* Rate display — top 3-col strip */}
      {hasRates ? (
        <div className="grid grid-cols-3 divide-x divide-[#edf2f4] rounded-t-2xl border-b border-[#edf2f4] bg-[#f8fafc]">
          {([
            ["Hourly", car.rates?.hourly],
            ["Half Day", car.rates?.halfDay],
            ["Full Day", car.rates?.fullDay],
          ] as [string, number | undefined][]).map(([label, val]) => (
            <div key={label} className="flex flex-col items-center py-3.5 text-center">
              <span className={`text-sm font-extrabold ${val ? "text-[#185b78]" : "text-[#c0cdd2]"}`}>
                {typeof val === "number" ? fmt(val) : "—"}
              </span>
              <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#7b9099]">{label}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-t-2xl border-b border-[#edf2f4] bg-[#f8fafc] py-4 text-center">
          <p className="text-sm font-bold text-[#185b78]">Contact us for rates</p>
        </div>
      )}

      <div className="space-y-4 p-5">
        <div className="rounded-xl bg-[#f8fafc] p-3.5 text-xs text-[#53666d]">
          <p className="font-bold text-[#13292e]">{car.brand} {car.name}</p>
          <p className="mt-1">
            {car.seats} seats · {car.category} · Hourly hire (min 2 hrs), half day, full day &amp; city-to-city transfers.
          </p>
          <p className="mt-1.5 text-[11px] text-[#7b9099]">Payment: Cash or Bank Transfer · All fees included</p>
        </div>

        {/* 3 action buttons only */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={goToBook}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#185b78] py-3.5 text-sm font-bold text-white transition hover:bg-[#2a91ad]"
          >
            Book
          </button>
          <a
            href={`https://wa.me/971545243668?text=${buildWAText()}`}
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1f8a5b] py-3.5 text-sm font-bold text-white transition hover:bg-[#19724b]"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
          <a
            href={TEL}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-[#dbe5e9] py-3 text-sm font-semibold text-[#13292e] transition hover:border-[#185b78]"
          >
            <Phone className="h-4 w-4 text-[#185b78]" /> Call Us
          </a>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Car Page ─── */
function CarPage() {
  const { car } = Route.useLoaderData();
  useReveal();
  const { fmt } = useCurrency();
  const full = `${car.brand} ${car.name}`;

  /* Similar cars — same class, different slug */
  const similarCars = cars
    .filter((c) => c.slug !== car.slug && getVehicleClass(c) === getVehicleClass(car))
    .slice(0, 4);

  return (
    <>
      {/* ── Hero ── */}
      <section className="relative h-[55vh] min-h-[300px] overflow-hidden sm:h-[62vh] md:h-[72vh]">
        <img src={car.image} alt={`${full} luxury chauffeur Dubai`}
          className="animate-kenburns absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a1510]/80 via-[#0a1510]/25 to-transparent" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-8 sm:px-6 sm:pb-14">
          <Link to="/fleet" className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 hover:text-[#d7b66a]">
            <ArrowLeft className="h-3.5 w-3.5" /> Fleet
          </Link>
          <div className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#d7b66a]">
            {car.brand} · {car.category}
          </div>
          <h1 className="mt-2 text-4xl font-extrabold text-white sm:text-5xl md:text-7xl">{car.name}</h1>
          <p className="mt-2 text-base italic text-white/65 sm:text-xl">{car.tagline}</p>
        </div>
      </section>

      {/* ── Body ── */}
      <section className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">

          {/* Left column */}
          <div className="space-y-8">

            {/* City-to-city banner (top priority) */}
            <div className="reveal rounded-2xl border border-[#185b78]/20 bg-gradient-to-br from-[#edf4f5] to-[#f8fafc] p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#185b78] text-white">
                  <Navigation className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-[#13292e] sm:text-xl">City-to-city transfers available</h2>
                  <p className="mt-1.5 text-sm leading-6 text-[#53666d]">
                    Book this {car.brand} {car.name} for point-to-point transfers anywhere in the UAE — Dubai to Abu Dhabi, airport pickups, hotel-to-hotel, or any custom route. All inclusive price, no hidden fees.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {["Dubai → Abu Dhabi", "Airport Pickup", "Hotel Transfers", "City Tours", "Inter-city UAE"].map((r) => (
                      <span key={r} className="rounded-full border border-[#185b78]/20 bg-white px-3 py-1 text-xs font-semibold text-[#185b78]">{r}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Interior & Cabin (inside details) */}
            <div className="reveal rounded-2xl border border-[#e3ecf0] bg-white p-5 sm:p-6">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b88424]">Interior &amp; Cabin</div>
              <h2 className="mt-1 text-xl font-bold text-[#13292e]">Inside the {car.brand} {car.name}</h2>
              <p className="mt-1.5 text-sm leading-6 text-[#53666d]">
                Designed for relaxed, quiet travel across Dubai and the UAE. Step inside to spacious seating, climate comfort, and onboard amenities.
              </p>
              {car.slug === "mercedes-v-class" && (
                <div className="mt-4 overflow-hidden rounded-2xl border border-[#e3ecf0]">
                  <img
                    src="/vclass-interior.jpg"
                    alt="Mercedes-Benz V-Class / Viano interior cabin"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}
              {car.slug === "mercedes-s-class" && (
                <div className="mt-4 overflow-hidden rounded-2xl border border-[#e3ecf0]">
                  <img
                    src="/sclass-interior.webp"
                    alt="Mercedes-Benz S-Class interior cabin"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}
              {car.slug === "cadillac-escalade" && (
                <div className="mt-4 overflow-hidden rounded-2xl border border-[#e3ecf0]">
                  <img
                    src="/escalade-interior.jpg"
                    alt="Cadillac Escalade interior cabin"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}
              {car.slug === "mercedes-sprinter" && (
                <div className="mt-4 overflow-hidden rounded-2xl border border-[#e3ecf0]">
                  <img
                    src="/sprinter-interior.jpg"
                    alt="Mercedes-Benz Sprinter interior cabin"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}
              {car.slug === "gmc-yukon-xl" && (
                <div className="mt-4 overflow-hidden rounded-2xl border border-[#e3ecf0]">
                  <img
                    src="/gmc-interior.jpg"
                    alt="GMC Yukon XL interior cabin"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {[
                  `Spacious ${car.seats}-seat luxury cabin`,
                  car.seats >= 10 ? "High-roof aisle with generous legroom" : car.seats >= 7 ? "3-row flexible seating & wide entry" : "Plush executive rear seating with ample legroom",
                  "Premium leather upholstery & soft-touch trim",
                  "Multi-zone climate control & rear AC vents",
                  "Sound-insulated cabin with ambient lighting",
                  "Complimentary WiFi & USB fast-charging ports",
                  "Premium surround audio & Bluetooth connectivity",
                  "Cold bottled water, tissues & reading lights",
                  car.seats >= 10 ? "Dedicated luggage bay (up to 20 bags)" : car.seats >= 7 ? "Spacious cargo area (up to 6 bags)" : "Generous luggage trunk (up to 3 bags)",
                  "Child seat available on request",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2.5 rounded-xl border border-[#edf2f4] bg-[#f8fafc] px-3.5 py-2.5 text-sm text-[#13292e]">
                    <Check className="h-4 w-4 shrink-0 text-[#1f8a5b]" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* What's included */}
            <div className="reveal">
              <h2 className="text-xl font-bold text-[#13292e]">What's included</h2>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {INCLUSIONS.map((item) => (
                  <div key={item} className="flex items-center gap-2.5 rounded-xl border border-[#e3ecf0] bg-white px-3.5 py-3 text-sm text-[#13292e]">
                    <Check className="h-4 w-4 shrink-0 text-[#1f8a5b]" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* Rate breakdown */}
            {(car.rates?.hourly || car.rates?.halfDay || car.rates?.fullDay) && (
              <div className="reveal rounded-2xl border border-[#e3ecf0] bg-white p-5">
                <h2 className="text-xl font-bold text-[#13292e]">Rate breakdown</h2>
                <div className="mt-4 space-y-2">
                  {car.rates?.hourly && (
                    <div className="flex items-center justify-between rounded-xl bg-[#f8fafc] px-4 py-3">
                      <span className="flex items-center gap-2 text-sm font-semibold text-[#13292e]">
                        <Clock className="h-4 w-4 text-[#185b78]" /> Hourly rate
                      </span>
                      <span className="text-base font-extrabold text-[#185b78]">
                        {fmt(car.rates.hourly)} <span className="text-xs font-normal text-[#7b9099]">/ hr</span>
                      </span>
                    </div>
                  )}
                  {car.rates?.halfDay && (
                    <div className="flex items-center justify-between rounded-xl bg-[#f8fafc] px-4 py-3">
                      <span className="flex items-center gap-2 text-sm font-semibold text-[#13292e]">
                        <Clock className="h-4 w-4 text-[#185b78]" /> Half day (up to 6 hrs)
                      </span>
                      <span className="text-base font-extrabold text-[#185b78]">{fmt(car.rates.halfDay)}</span>
                    </div>
                  )}
                  {car.rates?.fullDay && (
                    <div className="flex items-center justify-between rounded-xl bg-[#13292e] px-4 py-3">
                      <span className="flex items-center gap-2 text-sm font-semibold text-white">
                        <CalendarDays className="h-4 w-4 text-[#d7b66a]" /> Full day (up to 12 hrs)
                      </span>
                      <span className="text-base font-extrabold text-[#d7b66a]">{fmt(car.rates.fullDay)}</span>
                    </div>
                  )}
                </div>
                <p className="mt-3 text-[11px] text-[#7b9099]">All rates include chauffeur, fuel and VAT. Payment: Cash or Bank Transfer.</p>
              </div>
            )}

            {/* Service areas */}
            <div className="reveal">
              <h2 className="text-xl font-bold text-[#13292e]">Service areas</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah", "Al Ain", "Yas Island", "Palm Jumeirah", "DIFC"].map((loc) => (
                  <span key={loc} className="rounded-full border border-[#e3ecf0] bg-[#f8fafc] px-3.5 py-1.5 text-xs font-semibold text-[#53666d]">{loc}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: sticky booking panel */}
          <div className="lg:sticky lg:top-28">
            <BookingPanel car={car} />
          </div>
        </div>
      </section>

      {/* Similar vehicles */}
      {similarCars.length > 0 && (
        <section className="border-t border-[#e3ecf0] bg-[#f8fafc] px-4 py-10 md:px-6 md:py-14">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-2xl font-bold text-[#13292e]">Similar vehicles</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {similarCars.map((c) => (
                <Link key={c.slug} to="/fleet/$slug" params={{ slug: c.slug }}
                  className="group overflow-hidden rounded-2xl border border-[#e3ecf0] bg-white transition hover:border-[#185b78]/40 hover:shadow-md">
                  <div className="aspect-[4/3] overflow-hidden bg-[#edf4f5]">
                    <img src={c.image} alt={`${c.brand} ${c.name}`} loading="lazy"
                      className="h-full w-full object-cover transition group-hover:scale-105" />
                  </div>
                  <div className="p-3">
                    <div className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#b88424]">{c.brand}</div>
                    <div className="text-sm font-bold text-[#13292e]">{c.name}</div>
                    <div className="mt-0.5 text-[10px] text-[#7b9099]">{c.seats} seats · {c.category}</div>
                    {c.rates?.fullDay && (
                      <div className="mt-1.5 text-xs font-bold text-[#185b78]">{fmt(c.rates.fullDay)} / day</div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function getVehicleClass(car: { category: string }) {
  const c = car.category.toLowerCase();
  if (c.includes("ultra") || c.includes("supercar") || c.includes("grand tourer") ||
    c.includes("convertible") || c.includes("sports") || c.includes("super suv")) return "VIP";
  if (c.includes("vip") || c.includes("luxury") || c.includes("electric") ||
    c.includes("chauffeur") || c.includes("desert")) return "First Class";
  return "Executive";
}
