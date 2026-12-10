import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Plane, Crown, MapPin, Car as CarIcon, ShieldCheck, Clock, Star, Search, CheckCircle2, CalendarCheck, Hand, Luggage, Navigation, Gem, Users, CreditCard, Globe2, MessageCircle, Briefcase, Sparkles } from "lucide-react";
import { cars, experiences, wa, waExperience, TEL, PHONE } from "@/lib/cars";
import { CarCard, useReveal } from "@/components/site";
import { SearchBox } from "@/components/site-search";
import { buildPageMeta } from "@/lib/seo";
import { toast } from "sonner";
import expBalloon from "@/assets/exp-balloon.jpg";
import expYacht from "@/assets/exp-yacht.jpg";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () =>
    buildPageMeta({
      title: "Luxury Chauffeur Service in Dubai & Abu Dhabi",
      description:
        "Executive airport transfers, premium chauffeur service and private tours across Dubai and Abu Dhabi for business and leisure travelers.",
      path: "/",
      image: "/og-image.png",
    }),
  component: CleanHome,
});

function CleanHome() {
  useReveal();

  const categories = [
    ["Flights", "/images/flight.webp", true],
    ["Chauffeur", "/images/chuffers.webp", false],
    ["Car Rental", "/images/car rental.webp", true],
    ["Stay", "/images/stay.webp", true],
    ["Experiences", "/images/experence.webp", true],
    ["Holidays", "/images/holidays.webp", true],
  ] as const;

  const fleetPromos = [
    { title: "Executive Sedan", models: "Lexus ES 300h or similar", seats: 4, bags: 3, oldPrice: "1,000", price: "800", save: "200", image: "/fleet-bmw-x7.jpg" },
    { title: "First Class Sedan", models: "Mercedes-Benz E-Class, BMW 5 Series", seats: 4, bags: 3, oldPrice: "1,563", price: "1,250", save: "313", image: "/fleet-eqs.jpg" },
    { title: "First Class Van", models: "Mercedes-Benz V-Class", seats: 7, bags: 6, oldPrice: "1,650", price: "1,320", save: "330", image: "/vclass.jfif" },
    { title: "First Class SUV", models: "GMC Yukon XL", seats: 6, bags: 6, oldPrice: "1,688", price: "1,350", save: "338", image: "/gmc.jpg" },
  ] as const;

  const steps = [
    [Search, "60 seconds", "Book in 60 seconds", "Choose pickup, destination and travel time."],
    [CheckCircle2, "Instantly", "Get confirmation", "Receive your vehicle and chauffeur details."],
    [Navigation, "On arrival", "Meet your chauffeur", "Your professional chauffeur will be ready."],
    [CarIcon, "During your ride", "Travel in comfort", "Enjoy a smooth, private and discreet journey."],
  ] as const;

  const bookWhatsApp = (title: string, price: string) => {
    const message = encodeURIComponent(`Hi Limovia Tourism, I would like to book the ${title} (Full Day 10 Hours - AED ${price}).`);
    window.open(`https://wa.me/971545243668?text=${message}`, "_blank", "noopener,noreferrer");
  };

  const [selectedCar, setSelectedCar] = useState(0);

  return (
    <>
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
              return <Link key={label} to="/fleet" className="service-card group flex min-h-[138px] flex-col items-center justify-between rounded-[16px] border border-[#56b88b]/25 bg-white px-2 pb-3 pt-2 text-center shadow-[0_6px_18px_rgba(20,23,21,.06)] transition hover:-translate-y-[3px] hover:border-[#0e4f5c] sm:min-h-[195px] sm:px-[14px] sm:pb-[18px] sm:pt-[14px]"><span className="status-tag mb-1 h-[18px] self-end rounded-full px-1 text-[8px] opacity-0 sm:mb-2 sm:h-auto sm:text-[10px]">ACTIVE</span><div className="service-icon-box mb-2 flex h-[104px] w-full items-center justify-center sm:h-[128px] sm:mb-3"><img src={image} alt={label} className="h-auto max-h-[98px] w-auto max-w-[104px] object-contain drop-shadow-[0_8px_14px_rgba(14,79,92,0.14)] transition duration-200 ease-in-out group-hover:scale-[1.08] group-hover:drop-shadow-[0_12px_18px_rgba(14,79,92,0.20)] sm:max-h-[124px] sm:max-w-[132px]" /></div><h3 className="text-[.72rem] font-bold text-[#141715] sm:text-[.96rem]">{label}</h3></Link>;
            }
            return <button key={label} type="button" onClick={() => toast(`${label} — Coming soon`, { description: "This service is being prepared.", duration: 2200 })} className="service-card group flex min-h-[138px] flex-col items-center justify-between rounded-[16px] border border-[#141715]/10 bg-white px-2 pb-3 pt-2 text-center shadow-[0_6px_18px_rgba(20,23,21,.06)] transition hover:-translate-y-[3px] hover:border-[#0e4f5c] sm:min-h-[195px] sm:px-[14px] sm:pb-[18px] sm:pt-[14px]"><span className="status-tag mb-1 h-[18px] self-end rounded-full bg-[#f2efe6] px-1.5 py-1 text-[8px] font-bold text-[#6f6a5c] sm:mb-2 sm:h-auto sm:px-2 sm:text-[10px]">• SOON</span><div className="service-icon-box mb-2 flex h-[104px] w-full items-center justify-center sm:h-[128px] sm:mb-3"><img src={image} alt={label} className="h-auto max-h-[98px] w-auto max-w-[104px] object-contain drop-shadow-[0_8px_14px_rgba(14,79,92,0.14)] transition duration-200 ease-in-out group-hover:scale-[1.08] group-hover:drop-shadow-[0_12px_18px_rgba(14,79,92,0.20)] sm:max-h-[124px] sm:max-w-[132px]" /></div><h3 className="text-[.72rem] font-bold text-[#141715] sm:text-[.96rem]">{label}</h3></button>;
          })}
        </div>
      </section>
      </div>

      <section id="fleet" className="bg-[#f7f6f2] px-[5%] py-[76px] text-[#141413]">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div><h2 className="text-[clamp(1.8rem,3.2vw,2.4rem)] font-extrabold tracking-[-0.02em]">Our Chauffeur Fleet</h2><p className="text-[0.98rem] text-[#5c5a54]">Scroll or stop on a car name to open its selection.</p></div>
            <a href={wa()} target="_blank" rel="noreferrer" className="rounded-full border border-black/10 bg-white px-4 py-[9px] text-[.8rem] font-semibold">Inquire on WhatsApp →</a>
          </div>

          <div className="mb-7 flex items-center justify-between gap-3 rounded-[18px] border border-black/10 bg-white p-[12px] shadow-[0_6px_20px_rgba(20,20,19,.04)]">
            <div id="car-scroller-track" className="flex flex-1 gap-2.5 overflow-x-auto">
              {fleetPromos.map((car, index) => (
                <button key={car.title} type="button" onClick={() => setSelectedCar(index)} className={`whitespace-nowrap rounded-full border px-[18px] py-[10px] text-[.88rem] font-bold transition ${selectedCar === index ? "border-[#141413] bg-[#141413] text-white" : "border-transparent bg-[#efede6] text-[#141413] hover:border-[#b88424]/45 hover:bg-[#b88424]/14"}`}>{car.title}</button>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" aria-label="Previous car type" onClick={() => setSelectedCar((selectedCar - 1 + fleetPromos.length) % fleetPromos.length)} className="grid h-[38px] w-[38px] place-items-center rounded-full border border-black/10 bg-white text-lg">←</button>
              <button type="button" aria-label="Next car type" onClick={() => setSelectedCar((selectedCar + 1) % fleetPromos.length)} className="grid h-[38px] w-[38px] place-items-center rounded-full border border-black/10 bg-white text-lg">→</button>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {fleetPromos.map((car, index) => (
              <div key={car.title} className={`flex flex-col justify-between gap-[18px] rounded-[20px] border bg-white p-[12px] sm:p-[18px] shadow-[0_8px_24px_rgba(24,91,120,.09)] transition hover:-translate-y-[3px] ${selectedCar === index ? "-translate-y-1 border-[#185b78] shadow-[0_14px_32px_rgba(24,91,120,.22)]" : "border-[#185b78]/18"}`}>
                <div>
                  <div className="h-[210px] w-full overflow-hidden rounded-[14px] bg-[#edf4f5] sm:h-[165px]"><img src={car.image} alt={car.title} className="h-full w-full object-cover" /></div>
                  <h3 className="mt-[14px] text-[1.05rem] font-bold sm:text-[1.15rem]">{car.title}</h3>
                  <div className={`overflow-hidden border-t border-dashed border-[#185b78]/20 transition-all duration-300 ${selectedCar === index ? "max-h-[120px] opacity-100 pt-3" : "max-h-0 opacity-0"}`}><div className="rounded-xl border border-[#185b78]/35 bg-[#edf4f5] px-3 py-2 text-[.84rem] text-[#53666d]"><strong className="mb-0.5 block text-[#17262b]">{car.title} Selected</strong>Ready for Dubai &amp; Abu Dhabi chauffeur dispatch.</div></div>
                </div>
                <a href={`https://wa.me/971545243668?text=${encodeURIComponent(`Hello Limovia Tourism, I would like to book a ${car.title}.`)}`} target="_blank" rel="noreferrer" className="block w-full rounded-xl bg-[#185b78] px-4 py-3 text-center text-[.88rem] font-bold text-white transition hover:bg-[#2a91ad]">Book on WhatsApp</a>
              </div>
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
                "60 minutes free waiting": "More time for arrivals and baggage.",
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
          <div className="flex flex-wrap items-end justify-between gap-5"><div><div className="text-xs font-bold uppercase tracking-[0.25em] text-[#d7b66a]">How it works</div><h2 className="mt-3 text-3xl md:text-4xl">Four steps to your ride</h2></div></div>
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
