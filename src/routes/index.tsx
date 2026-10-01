import { createFileRoute, Link } from "@tanstack/react-router";
import { Plane, Crown, MapPin, Car as CarIcon, ShieldCheck, Clock, Star } from "lucide-react";
import { cars, wa, TEL, PHONE } from "@/lib/cars";
import { CarCard, useReveal } from "@/components/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FD Dubai — VIP Luxury Car & Chauffeur Service UAE" },
      { name: "description", content: "Rolls-Royce, Maybach, Lamborghini and more. VIP chauffeur, airport transfers and luxury car lift across all UAE Emirates, 24/7." },
      { property: "og:title", content: "FD Dubai — VIP Luxury Car & Chauffeur Service" },
      { property: "og:description", content: "Rolls-Royce, Maybach, Lamborghini and more across all seven Emirates, 24/7." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const services = [
  { icon: Plane, t: "Airport Transfers", d: "Meet & greet at DXB, DWC and AUH with live flight tracking." },
  { icon: Crown, t: "VIP Chauffeur", d: "Discreet, suited chauffeurs for business, weddings and events." },
  { icon: CarIcon, t: "Luxury Car Lift", d: "Daily, weekly and monthly in brand-new flagship models." },
  { icon: MapPin, t: "Private City Tours", d: "Dubai, Abu Dhabi and beyond — curated at your pace." },
];

function Index() {
  useReveal();
  const heroes = [cars[0], cars[1], cars[3]].filter(Boolean) as typeof cars;
  return (
    <>
      <section className="relative h-screen min-h-[640px] overflow-hidden">
        {heroes.map((c) => (
          <div key={c.slug} className="hero-slide absolute inset-0">
            <img src={c.image} alt={c.name} className="animate-kenburns h-full w-full object-cover" width={1600} height={1008} />
          </div>
        ))}
        <div className="bg-veil absolute inset-0" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-24">
          <div className="eyebrow animate-reveal">Premium UAE Travel & Tourism</div>
          <h1 className="animate-reveal mt-6 max-w-4xl text-6xl leading-[0.95] md:text-8xl" style={{ animationDelay: "0.15s" }}>
            Arrive in <em className="text-gold-gradient">absolute</em> luxury.
          </h1>
          <p className="animate-reveal mt-6 max-w-xl text-muted-foreground" style={{ animationDelay: "0.3s" }}>
            Rolls-Royce, Maybach, Lamborghini and Bentley — with professional chauffeurs across all seven Emirates, 24/7.
          </p>
          <div className="animate-reveal mt-10 flex flex-wrap gap-4" style={{ animationDelay: "0.45s" }}>
            <Link to="/fleet" className="bg-gold-gradient px-8 py-4 text-xs font-semibold uppercase tracking-[0.3em] text-primary-foreground shadow-gold transition-transform hover:-translate-y-0.5">Explore the Fleet</Link>
            <a href={TEL} className="border border-foreground/30 px-8 py-4 text-xs uppercase tracking-[0.3em] transition-colors hover:border-gold hover:text-gold">Call {PHONE}</a>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-y bg-card py-5">
        <div className="animate-marquee flex w-max gap-16 whitespace-nowrap font-display text-2xl text-muted-foreground">
          {[...cars, ...cars].map((c, i) => (
            <span key={i}>{c.brand} <span className="text-gold">✦</span></span>
          ))}
        </div>
      </div>

      <section className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-20 md:grid-cols-4">
        {[["100+", "Vehicles"], ["7", "Emirates"], ["24/7", "Availability"], ["5000+", "VIP Clients"]].map(([n, l]) => (
          <div key={l} className="reveal border-l border-gold/40 pl-6">
            <div className="font-display text-5xl text-gold-gradient">{n}</div>
            <div className="mt-2 text-xs uppercase tracking-[0.3em] text-muted-foreground">{l}</div>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="reveal flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="eyebrow">The Collection</div>
            <h2 className="mt-4 text-5xl md:text-6xl">Signature Fleet</h2>
          </div>
          <Link to="/fleet" className="text-xs uppercase tracking-[0.3em] text-gold hover:underline">View all cars →</Link>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {cars.slice(0, 6).map((c) => <CarCard key={c.slug} car={c} />)}
        </div>
      </section>

      <section className="relative my-20 h-[70vh] overflow-hidden">
        <img src={cars[6]!.image} alt="VIP chauffeur at Dubai private terminal" loading="lazy" className="animate-kenburns absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-background/60" />
        <div className="reveal relative mx-auto flex h-full max-w-7xl flex-col justify-center px-6">
          <div className="eyebrow">Private Terminal Service</div>
          <h2 className="mt-4 max-w-2xl text-5xl md:text-7xl">Your chauffeur is already waiting.</h2>
          <a href={wa("I would like a VIP airport transfer.")} target="_blank" rel="noreferrer" className="mt-10 w-fit border border-gold px-8 py-4 text-xs uppercase tracking-[0.3em] text-gold transition-all hover:bg-gold hover:text-primary-foreground">Reserve airport pickup</a>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="eyebrow reveal">What We Offer</div>
        <h2 className="reveal mt-4 text-5xl md:text-6xl">Services</h2>
        <div className="mt-12 grid gap-px bg-border md:grid-cols-4">
          {services.map((s) => (
            <div key={s.t} className="reveal group bg-background p-8 transition-colors hover:bg-card">
              <s.icon className="h-8 w-8 text-gold transition-transform group-hover:scale-110" strokeWidth={1.2} />
              <h3 className="mt-6 text-2xl">{s.t}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-24 md:grid-cols-3">
        {[[ShieldCheck, "Licensed & insured", "Professional drivers with deep UAE route knowledge."], [Clock, "Always on time", "24/7 availability with guaranteed punctual pickups."], [Star, "Trusted by thousands", "Five-star experiences built on discretion and reliability."]].map(([I, t, d]) => {
          const Icon = I as typeof ShieldCheck;
          return (
            <div key={t as string} className="reveal">
              <Icon className="h-6 w-6 text-gold" strokeWidth={1.2} />
              <h3 className="mt-4 text-2xl">{t as string}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d as string}</p>
            </div>
          );
        })}
      </section>
    </>
  );
}
