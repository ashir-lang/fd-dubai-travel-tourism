import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  Briefcase,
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
  CalendarDays,
} from "lucide-react";
import { cars, TEL, waCarWithRates, type Car as CarType } from "@/lib/cars";
import { useReveal } from "@/components/site";
import { buildPageMeta, getCarSchema } from "@/lib/seo";
import { useCurrency } from "@/context/CurrencyContext";

export const Route = createFileRoute("/fleet/$slug")({
  loader: ({ params }) => {
    const car = cars.find((c) => c.slug === params.slug);
    if (!car) throw notFound();
    return { car };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return buildPageMeta({
        title: "Luxury Vehicle",
        description: "Luxury chauffeur service for premium vehicles across Dubai and Abu Dhabi.",
        path: "/fleet",
      });
    }
    const car = loaderData.car;
    const n = `${car.brand} ${car.name}`;
    const d = `${n} chauffeur Dubai. Airport transfers, hourly hire, and city-to-city rides. ${car.seats} seats. Book online or WhatsApp.`;
    const pageMeta = buildPageMeta({
      title: `${car.brand} ${car.name} — Chauffeur Dubai`,
      description: d,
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

/* ─── City lists ─── */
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
  "Al Quoz",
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

/* ─── Booking form ─── */
type ServiceType = "hourly" | "city-to-city";

function BookingPanel({ car }: { car: CarType }) {
  const { fmt } = useCurrency();
  const [service, setService] = useState<ServiceType>("hourly");
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [hours, setHours] = useState("3");
  const [pax, setPax] = useState("2");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const hasRates = !!(car.rates?.hourly || car.rates?.halfDay || car.rates?.fullDay);

  const buildWhatsAppText = () => {
    const lines = [
      `Hello LIMOVIA TOURISM 👋`,
      ``,
      `🚘 *Booking Request*`,
      `Vehicle: ${car.brand} ${car.name} (${car.category})`,
      `Service: ${service === "hourly" ? "Hourly hire" : "City-to-city transfer"}`,
      ``,
      service === "hourly"
        ? `Duration: ${hours} hour${Number(hours) !== 1 ? "s" : ""}`
        : `Pickup: ${pickup || "—"}`,
      service === "city-to-city" ? `Drop-off: ${dropoff || "—"}` : null,
      `Date: ${date || "—"}`,
      `Time: ${time || "—"}`,
      `Passengers: ${pax}`,
      ``,
      `Name: ${name || "—"}`,
      `Phone: ${phone || "—"}`,
      notes ? `Notes: ${notes}` : null,
      ``,
      `Please confirm availability and pricing. Thank you!`,
    ].filter((l) => l !== null).join("\n");
    return encodeURIComponent(lines);
  };

  const inputCls = "w-full rounded-xl border border-[#cfe0e6] bg-white px-3.5 py-2.5 text-sm text-[#13292e] outline-none focus:border-[#185b78] focus:ring-2 focus:ring-[#185b78]/10";
  const labelCls = "block text-[10px] font-bold uppercase tracking-[0.14em] text-[#53666d] mb-1.5";

  return (
    <div className="rounded-2xl border border-[#185b78]/15 bg-white shadow-[0_14px_38px_rgba(19,41,46,.08)]">
      {/* Rate display */}
      {hasRates ? (
        <div className="grid grid-cols-3 divide-x divide-[#e3ecf0] rounded-t-2xl border-b border-[#e3ecf0] bg-[#f8fafc]">
          {[
            ["Hourly", car.rates?.hourly],
            ["Half day", car.rates?.halfDay],
            ["Full day", car.rates?.fullDay],
          ].map(([label, val]) => (
            <div key={label as string} className="flex flex-col items-center py-3 px-2 text-center">
              <span className={`text-sm font-extrabold ${val ? "text-[#185b78]" : "text-[#b9c7cb]"}`}>
                {typeof val === "number" ? fmt(val) : "—"}
              </span>
              <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#7b9099]">{label as string}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-t-2xl border-b border-[#e3ecf0] bg-[#f8fafc] px-5 py-3 text-center">
          <p className="text-sm font-bold text-[#185b78]">Contact us for a custom rate</p>
          <p className="mt-0.5 text-xs text-[#7b9099]">WhatsApp or call for pricing</p>
        </div>
      )}

      <div className="p-5 space-y-4">
        {/* Service selector */}
        <div>
          <p className={labelCls}>Service type</p>
          <div className="grid grid-cols-2 gap-2">
            {([["hourly", "Hourly Hire", <Clock key="c" className="h-4 w-4" />], ["city-to-city", "City to City", <Navigation key="n" className="h-4 w-4" />]] as [ServiceType, string, React.ReactNode][]).map(([val, label, icon]) => (
              <button
                key={val}
                type="button"
                onClick={() => setService(val)}
                className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-bold transition ${
                  service === val
                    ? "border-[#185b78] bg-[#185b78] text-white"
                    : "border-[#cfe0e6] bg-white text-[#13292e] hover:border-[#185b78]"
                }`}
              >
                {icon} {label}
              </button>
            ))}
          </div>
        </div>

        {/* Route fields */}
        {service === "hourly" ? (
          <div>
            <label className={labelCls}>Pickup location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#185b78]" />
              <select value={pickup} onChange={(e) => setPickup(e.target.value)} className={`${inputCls} pl-9`}>
                <option value="">Select pickup location</option>
                {UAE_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className={labelCls}>Pickup location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#185b78]" />
                <select value={pickup} onChange={(e) => setPickup(e.target.value)} className={`${inputCls} pl-9`}>
                  <option value="">Select pickup city</option>
                  {UAE_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className={labelCls}>Drop-off location</label>
              <div className="relative">
                <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#185b78]" />
                <select value={dropoff} onChange={(e) => setDropoff(e.target.value)} className={`${inputCls} pl-9`}>
                  <option value="">Select drop-off city</option>
                  {UAE_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Date / time / duration */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Date</label>
            <div className="relative">
              <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#185b78]" />
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${inputCls} pl-9`} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Time</label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#185b78]" />
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={`${inputCls} pl-9`} />
            </div>
          </div>
        </div>

        {service === "hourly" && (
          <div>
            <label className={labelCls}>Duration (hours)</label>
            <select value={hours} onChange={(e) => setHours(e.target.value)} className={inputCls}>
              {["1","2","3","4","5","6","8","10","12"].map((h) => (
                <option key={h} value={h}>{h} hour{Number(h) !== 1 ? "s" : ""}</option>
              ))}
            </select>
          </div>
        )}

        {/* Passengers */}
        <div>
          <label className={labelCls}>Passengers</label>
          <div className="relative">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#185b78]" />
            <select value={pax} onChange={(e) => setPax(e.target.value)} className={`${inputCls} pl-9`}>
              {Array.from({ length: car.seats }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n} passenger{n !== 1 ? "s" : ""}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Contact */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Your name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Phone / WhatsApp</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+971 50 000 0000" type="tel" className={inputCls} />
          </div>
        </div>

        <div>
          <label className={labelCls}>Special requests (optional)</label>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Child seat, extra stop, meet & greet…" className={inputCls} />
        </div>

        {/* Payment note */}
        <p className="text-[10px] text-[#7b9099]">Payment: Cash or Bank Transfer · All fees included</p>

        {/* CTA Buttons */}
        <div className="space-y-2.5 pt-1">
          <Link
            to="/book"
            search={{ car: car.slug }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#185b78] py-3.5 text-sm font-bold text-white transition hover:bg-[#2a91ad]"
          >
            Book Now — Fill Full Form →
          </Link>
          <a
            href={`https://wa.me/971545243668?text=${buildWhatsAppText()}`}
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1f8a5b] py-3.5 text-sm font-bold text-white transition hover:bg-[#19724b]"
          >
            <MessageCircle className="h-4 w-4" /> Send via WhatsApp
          </a>
          <a
            href={TEL}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-[#cfe0e6] py-3 text-sm font-semibold text-[#13292e] transition hover:border-[#185b78]"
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
  const otherCars = cars
    .filter((c) => c.slug !== car.slug && getVehicleClass(c) === getVehicleClass(car))
    .slice(0, 4);

  return (
    <>
      {/* Hero */}
      <section className="relative h-[55vh] min-h-[320px] overflow-hidden sm:h-[65vh] md:h-[75vh]">
        <img
          src={car.image}
          alt={`${full} luxury chauffeur Dubai`}
          className="animate-kenburns absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a1510]/80 via-[#0a1510]/30 to-transparent" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-8 sm:px-6 sm:pb-14">
          <Link to="/fleet" className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 hover:text-[#d7b66a]">
            <ArrowLeft className="h-3.5 w-3.5" /> Fleet
          </Link>
          <div className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#d7b66a]">{car.brand} · {car.category}</div>
          <h1 className="mt-2 text-4xl font-extrabold text-white sm:text-5xl md:text-7xl">{car.name}</h1>
          <p className="mt-2 text-lg italic text-white/70 sm:text-xl">{car.tagline}</p>
        </div>
      </section>

      {/* Body */}
      <section className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">

          {/* Left column */}
          <div className="space-y-8">

            {/* Specs */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                [Cog,    "Engine",  car.engine],
                [Zap,    "Power",   `${car.hp} HP`],
                [Gauge,  "0–100",   car.speed],
                [Users,  "Seats",   `${car.seats} passengers`],
              ].map(([Icon, label, value]) => {
                const I = Icon as typeof Cog;
                return (
                  <div key={label as string} className="reveal rounded-2xl border border-[#e3ecf0] bg-white p-4">
                    <I className="h-5 w-5 text-[#b88424]" strokeWidth={1.4} />
                    <div className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#7b9099]">{label as string}</div>
                    <div className="mt-1 text-base font-bold text-[#13292e]">{value as string}</div>
                  </div>
                );
              })}
            </div>

            {/* City-to-city banner */}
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

            {/* What's included */}
            <div className="reveal">
              <h2 className="text-xl font-bold text-[#13292e]">What's included</h2>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {INCLUSIONS.map((item) => (
                  <div key={item} className="flex items-center gap-2.5 rounded-xl border border-[#e3ecf0] bg-white px-3.5 py-3 text-sm text-[#13292e]">
                    <Check className="h-4 w-4 shrink-0 text-[#1f8a5b]" />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* Service locations */}
            <div className="reveal">
              <h2 className="text-xl font-bold text-[#13292e]">Service areas</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah", "Al Ain", "Yas Island", "Palm Jumeirah", "DIFC"].map((loc) => (
                  <span key={loc} className="rounded-full border border-[#e3ecf0] bg-[#f8fafc] px-3.5 py-1.5 text-xs font-semibold text-[#53666d]">{loc}</span>
                ))}
              </div>
            </div>

            {/* Rates breakdown (if available) */}
            {(car.rates?.hourly || car.rates?.halfDay || car.rates?.fullDay) && (
              <div className="reveal rounded-2xl border border-[#e3ecf0] bg-white p-5">
                <h2 className="text-xl font-bold text-[#13292e]">Rate breakdown</h2>
                <div className="mt-4 space-y-2">
                  {car.rates?.hourly && (
                    <div className="flex items-center justify-between rounded-xl bg-[#f8fafc] px-4 py-3">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#13292e]">
                        <Clock className="h-4 w-4 text-[#185b78]" /> Hourly rate
                      </div>
                      <span className="text-base font-extrabold text-[#185b78]">{fmt(car.rates.hourly)} <span className="text-xs font-normal text-[#7b9099]">/ hr</span></span>
                    </div>
                  )}
                  {car.rates?.halfDay && (
                    <div className="flex items-center justify-between rounded-xl bg-[#f8fafc] px-4 py-3">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#13292e]">
                        <Clock className="h-4 w-4 text-[#185b78]" /> Half day (up to 6 hrs)
                      </div>
                      <span className="text-base font-extrabold text-[#185b78]">{fmt(car.rates.halfDay)}</span>
                    </div>
                  )}
                  {car.rates?.fullDay && (
                    <div className="flex items-center justify-between rounded-xl bg-[#13292e] px-4 py-3">
                      <div className="flex items-center gap-2 text-sm font-semibold text-white">
                        <CalendarDays className="h-4 w-4 text-[#d7b66a]" /> Full day (up to 12 hrs)
                      </div>
                      <span className="text-base font-extrabold text-[#d7b66a]">{fmt(car.rates.fullDay)}</span>
                    </div>
                  )}
                </div>
                <p className="mt-3 text-[11px] text-[#7b9099]">All rates include chauffeur, fuel and VAT. Payment: Cash or Bank Transfer.</p>
              </div>
            )}
          </div>

          {/* Right: Booking Panel */}
          <div className="lg:sticky lg:top-28">
            <BookingPanel car={car} />
          </div>
        </div>
      </section>

      {/* More vehicles */}
      {otherCars.length > 0 && (
        <section className="border-t border-[#e3ecf0] bg-[#f8fafc] px-4 py-10 md:px-6 md:py-14">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-2xl font-bold text-[#13292e]">Similar vehicles</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {otherCars.map((c) => (
                <Link
                  key={c.slug}
                  to="/fleet/$slug"
                  params={{ slug: c.slug }}
                  className="group overflow-hidden rounded-2xl border border-[#e3ecf0] bg-white transition hover:border-[#185b78]/40 hover:shadow-md"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#edf4f5]">
                    <img src={c.image} alt={`${c.brand} ${c.name}`} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
                  </div>
                  <div className="p-3">
                    <div className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#b88424]">{c.brand}</div>
                    <div className="text-sm font-bold text-[#13292e]">{c.name}</div>
                    <div className="mt-1 text-[10px] text-[#7b9099]">{c.seats} seats · {c.category}</div>
                    {c.rates?.fullDay && (
                      <div className="mt-1.5 text-xs font-bold text-[#185b78]">From AED {c.rates.fullDay.toLocaleString()}/day</div>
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
  if (c.includes("ultra") || c.includes("supercar") || c.includes("grand tourer") || c.includes("convertible") || c.includes("sports") || c.includes("super suv")) return "VIP";
  if (c.includes("vip") || c.includes("luxury") || c.includes("electric") || c.includes("chauffeur") || c.includes("desert")) return "First Class";
  return "Executive";
}
