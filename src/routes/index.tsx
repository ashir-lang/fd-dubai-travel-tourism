import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Plane, Crown, MapPin, Car as CarIcon, ShieldCheck, Clock, Star, Search, CheckCircle2, CalendarCheck, Hand, Luggage, Navigation, Gem, Users, CreditCard, Globe2, MessageCircle, Briefcase, Sparkles } from "lucide-react";
import { cars, experiences, wa, waExperience, TEL, PHONE } from "@/lib/cars";
import { CarCard, useReveal } from "@/components/site";
import { SearchBox } from "@/components/site-search";
import { buildPageMeta, getHomeFaqSchema } from "@/lib/seo";
import { toast } from "sonner";
import expBalloon from "@/assets/exp-balloon.jpg";
import expYacht from "@/assets/exp-yacht.jpg";
import { FEATURED_CAR_SLUGS, getCarBookingQuote } from "@/lib/booking";
import { useCurrency } from "@/context/CurrencyContext";

const featuredCars = FEATURED_CAR_SLUGS.map((slug) => cars.find((c) => c.slug === slug)).filter((c): c is (typeof cars)[number] => Boolean(c));

export const Route = createFileRoute("/")({
  head: () =>
    buildPageMeta({
      title: "Luxury Chauffeur Service in Dubai & Abu Dhabi",
      description:
        "Book 24/7 luxury chauffeur service, DXB airport transfers, Dubai to Abu Dhabi rides, and private tours with LIMOVIA TOURISM. Professional drivers & VIP fleet.",
      path: "/",
      image: "/og-image.png",
      keywords: [
        "Dubai chauffeur service",
        "luxury airport transfer Dubai",
        "DXB airport pickup",
        "Dubai to Abu Dhabi chauffeur",
        "VIP car with driver Dubai",
        "private tour Dubai",
        "LIMOVIA TOURISM",
      ],
      extraSchemas: [getHomeFaqSchema()],
    }),
  component: CleanHome,
});

function CleanHome() {
  useReveal();
  const { fmt } = useCurrency();

  const categories = [
    ["Flights", "/images/flight.webp", true],
    ["Chauffeur", "/images/chuffers.webp", false],
    ["Car Rental", "/images/car rental.webp", true],
    ["Stay", "/images/stay.webp", true],
    ["Experiences", "/images/experence.webp", true],
    ["Holidays", "/images/holidays.webp", true],
  ] as const;

  const steps = [
    [Search, "60 seconds", "Book in 60 seconds", "Choose pickup, destination and travel time."],
    [CheckCircle2, "Instantly", "Get confirmation", "Receive your vehicle and chauffeur details."],
    [Navigation, "On arrival", "Meet your chauffeur", "Your professional chauffeur will be ready."],
    [CarIcon, "During your ride", "Travel in comfort", "Enjoy a smooth, private and discreet journey."],
  ] as const;

  return (
    <>
      <h1 className="sr-only">
        Luxury Chauffeur Service &amp; Airport Transfers in Dubai &amp; Abu Dhabi — LIMOVIA TOURISM
      </h1>
      <section className="hero-poster relative h-[220px] w-full overflow-hidden bg-[#08120e] sm:h-auto sm:aspect-[6336/2430]">
        <img
          src="/limovia-hero-4k.jpg"
          alt="Limovia Tourism luxury chauffeur, up to 50 percent off"
          width={6336}
          height={2430}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[58%_center] sm:object-contain"
        />

        <Link
          to="/fleet"
          className="hero-cta absolute bottom-[7%] left-[5%] inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#e6af4f] px-5 py-3 text-[12px] font-bold text-[#102016] shadow-[0_8px_24px_rgba(0,0,0,.22)] transition hover:-translate-y-0.5 hover:bg-[#f1c36b] sm:bottom-[9%] sm:left-[6.2%] sm:px-7 sm:py-3 sm:text-[14px] lg:bottom-[15%]"
          aria-label="Explore Limovia chauffeur offers"
        >
          Explore chauffeur offers <span aria-hidden="true">→</span>
        </Link>

        <a
          href="https://wa.me/971545243668"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-[4%] right-[3%] hidden items-center gap-2 rounded-full bg-[#071511]/70 px-3 py-2 text-[13px] font-semibold text-white backdrop-blur-sm transition hover:bg-[#071511]/90 sm:flex sm:right-[4.5%]"
          aria-label="Contact Limovia on WhatsApp"
        >
          <span className="text-[#e6af4f]" aria-hidden="true">●</span>
          Dubai &amp; the UAE
        </a>
      </section>

      <div className="bg-[#f7f6f2] text-[#141413]">
      <section id="services" className="services-bar relative z-[10] w-full px-[3%] pt-3 sm:-mt-[54px] sm:px-[5%]">
        <div className="services-grid mx-auto grid max-w-7xl grid-cols-3 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((item) => {
            const [label, image, soon] = item;
            if (label === "Chauffeur") {
              return <Link key={label} to="/book" className="service-card group flex min-h-[138px] flex-col items-center justify-between rounded-[16px] border-2 border-[#1f8a5b]/40 bg-white px-2 pb-3 pt-2 text-center shadow-[0_10px_24px_rgba(31,138,91,.14)] transition hover:-translate-y-[3px] hover:border-[#1f8a5b] sm:min-h-[195px] sm:px-[14px] sm:pb-[18px] sm:pt-[14px]"><span className="status-tag mb-1 h-[18px] self-end rounded-full bg-[#dff3e7] px-2 py-0.5 text-[8px] font-bold text-[#1f8a5b] sm:mb-2 sm:h-auto sm:text-[10px]">• BOOK NOW</span><div className="service-icon-box mb-2 flex h-[104px] w-full items-center justify-center sm:h-[128px] sm:mb-3"><img src={image} alt={label} className="h-auto max-h-[98px] w-auto max-w-[104px] object-contain drop-shadow-[0_8px_14px_rgba(14,79,92,0.14)] transition duration-200 ease-in-out group-hover:scale-[1.08] group-hover:drop-shadow-[0_12px_18px_rgba(14,79,92,0.20)] sm:max-h-[124px] sm:max-w-[132px]" /></div><h3 className="text-[.72rem] font-bold text-[#185b78] sm:text-[.96rem]">{label}</h3></Link>;
            }
            return <button key={label} type="button" onClick={() => toast(`${label} — Coming soon`, { description: "This service is being prepared.", duration: 2200 })} className="service-card group flex min-h-[138px] flex-col items-center justify-between rounded-[16px] border border-[#141715]/10 bg-white px-2 pb-3 pt-2 text-center shadow-[0_6px_18px_rgba(20,23,21,.06)] transition hover:-translate-y-[3px] hover:border-[#0e4f5c] sm:min-h-[195px] sm:px-[14px] sm:pb-[18px] sm:pt-[14px]"><span className="status-tag mb-1 h-[18px] self-end rounded-full bg-[#f2efe6] px-1.5 py-1 text-[8px] font-bold text-[#6f6a5c] sm:mb-2 sm:h-auto sm:px-2 sm:text-[10px]">• SOON</span><div className="service-icon-box mb-2 flex h-[104px] w-full items-center justify-center sm:h-[128px] sm:mb-3"><img src={image} alt={label} className="h-auto max-h-[98px] w-auto max-w-[104px] object-contain drop-shadow-[0_8px_14px_rgba(14,79,92,0.14)] transition duration-200 ease-in-out group-hover:scale-[1.08] group-hover:drop-shadow-[0_12px_18px_rgba(14,79,92,0.20)] sm:max-h-[124px] sm:max-w-[132px]" /></div><h3 className="text-[.72rem] font-bold text-[#141715] sm:text-[.96rem]">{label}</h3></button>;
          })}
        </div>
      </section>
      </div>

      <section id="fleet" className="bg-[#f7f6f2] py-[64px] text-[#141413] sm:py-[76px]">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 px-[5%]">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#b88424]">Most booked</p>
              <h2 className="mt-1 text-[clamp(1.8rem,3.2vw,2.4rem)] font-extrabold tracking-[-0.02em]">Our Chauffeur Fleet</h2>
              <p className="text-[0.98rem] text-[#5c5a54]">Pick a car to start your booking.</p>
            </div>
            <Link to="/fleet" className="shrink-0 rounded-full border border-black/10 bg-white px-4 py-[9px] text-[.8rem] font-semibold">View all →</Link>
          </div>

          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-[5%] pb-4 lg:grid lg:grid-cols-5 lg:overflow-visible">
            {featuredCars.map((car) => (
              <Link
                key={car.slug}
                to="/book"
                search={{ car: car.slug }}
                aria-label={`Book ${car.brand} ${car.name}`}
                className="group flex w-[72%] shrink-0 snap-start flex-col overflow-hidden rounded-[16px] border border-[#185b78]/18 bg-white shadow-[0_8px_24px_rgba(24,91,120,.09)] transition hover:-translate-y-1 hover:border-[#185b78] hover:shadow-[0_14px_32px_rgba(24,91,120,.2)] sm:w-[320px] sm:rounded-[20px] lg:w-auto"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#edf4f5] sm:aspect-[4/3]">
                  <img src={car.image} alt={`${car.brand} ${car.name} with chauffeur in Dubai`} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute left-2 top-2 rounded-full bg-white/92 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-[#185b78] sm:left-3 sm:top-3 sm:px-3 sm:text-[10px] sm:tracking-[0.14em]">{car.category}</span>
                </div>
                <div className="flex flex-1 flex-col p-3 sm:p-4">
                  <div className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#b88424] sm:text-[11px] sm:tracking-[0.18em]">{car.brand}</div>
                  <h3 className="mt-1 text-base font-bold leading-tight text-[#141413] sm:text-[1.2rem]">{car.name}</h3>
                  <p className="mt-1 line-clamp-2 text-[.75rem] leading-4 text-[#5c5a54] sm:line-clamp-none sm:text-[.84rem] sm:leading-5">{car.tagline}</p>
                  <div className="mt-2 flex items-center gap-1.5 text-[.76rem] font-semibold text-[#17262b] sm:mt-3 sm:text-[.82rem]"><Users className="h-3.5 w-3.5 text-[#185b78] sm:h-4 sm:w-4" /> {car.seats} seats</div>
                  <div className="mt-1 text-[.75rem] font-bold text-[#185b78]">From {fmt(getCarBookingQuote(car, "Airport transfer").priceAed)}</div>
                  <span className="mt-3 block rounded-xl bg-[#185b78] px-3 py-2.5 text-center text-[.8rem] font-bold text-white transition group-hover:bg-[#2a91ad] sm:mt-4 sm:px-4 sm:py-3 sm:text-[.88rem]">Book now →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[#e9e5da] bg-[#f7f6f1] px-5 py-12">
        <div className="mx-auto grid max-w-7xl gap-8 overflow-hidden rounded-3xl border border-[#e2dfd4] bg-white lg:grid-cols-[.42fr_.58fr]">
          <img src={cars[6]!.image} alt="Luxury airport chauffeur" className="h-[260px] w-full object-cover lg:h-full" loading="lazy" />
          <div className="p-7 md:p-10">
            <h2 className="text-3xl text-[#30332f] md:text-4xl">Airport pickups, done right</h2>
            <p className="mt-3 text-sm text-[#7d8078]">Land, walk out, and your chauffeur is already there.</p>
            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              {Object.entries({
                "Flight tracking": "We adjust to delays automatically.",
                "10 minutes free waiting": "More time for arrivals and baggage.",
                "Meet & greet": "Your chauffeur waits at arrivals.",
                "Help with luggage": "Bags are carried and loaded for you.",
              }).map(([title, desc]) => {
                return (
                  <div key={title as string} className="flex gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f3f0e7] text-[#b9934e]">
                      <Plane className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[#30332f]">{title as string}</h3>
                      <p className="mt-1 text-xs leading-5 text-[#7d8078]">{desc as string}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="overflow-hidden rounded-3xl bg-[#1b1d1b] px-6 py-10 text-white md:px-10">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.25em] text-[#d7b66a]">How it works</div>
              <h2 className="mt-3 text-3xl md:text-4xl">Four steps to your ride</h2>
            </div>
            <Link
              to="/book"
              className="inline-flex items-center gap-2 rounded-full bg-[#e6af4f] px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#102016] transition hover:bg-[#f1c36b]"
            >
              Book in 60 seconds <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-7 md:grid-cols-4">
            {steps.map(([Icon, eyebrow, title, desc], i) => (
              <div key={title} className="relative text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-[#d7b66a]/40 bg-white/5 text-[#d7b66a]"><Icon className="h-5 w-5" /></span>
                <div className="mt-5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#d7b66a]">{eyebrow}</div>
                <h3 className="mt-3 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-xs leading-6 text-white/55">{desc}</p>
                {i < 3 && <span className="absolute left-[62%] top-6 hidden w-[76%] border-t border-dashed border-[#d7b66a]/25 md:block" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20">
        <div className="grid gap-8 text-center sm:grid-cols-3">
          {[ [ShieldCheck, "Licensed & insured"], [Clock, "Always on time"], [Star, "Trusted by VIP clients"] ].map(([Icon, title]) => {
            const FeatureIcon = Icon as typeof ShieldCheck;
            return <div key={title as string} className="reveal rounded-2xl border border-[#e9e5da] p-8"><FeatureIcon className="mx-auto h-7 w-7 text-[#b9934e]" /><h3 className="mt-4 text-xl">{title as string}</h3></div>;
          })}
        </div>
      </section>
    </>
  );
}
