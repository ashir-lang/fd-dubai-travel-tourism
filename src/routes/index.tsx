import { createFileRoute, Link } from "@tanstack/react-router";
import { Plane, Crown, MapPin, Car as CarIcon, ShieldCheck, Clock, Star } from "lucide-react";
import { cars, experiences, wa, waExperience, TEL, PHONE } from "@/lib/cars";
import { CarCard, useReveal } from "@/components/site";
import { SearchBox } from "@/components/site-search";
import { buildPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    buildPageMeta({
      title: "Luxury Chauffeur Service in Dubai & Abu Dhabi",
      description:
        "Executive airport transfers, premium chauffeur service and private tours across Dubai and Abu Dhabi for business and leisure travelers.",
      path: "/",
      image: "/og-image.png",
    }),
  component: Index,
});

const services = [
  {
    icon: Plane,
    t: "Airport Pick & Drop",
    d: "Professional airport transfers with punctual chauffeur service in Dubai and Abu Dhabi.",
  },
  {
    icon: Crown,
    t: "Private Chauffeur",
    d: "Executive travel for business, leisure, events and VIP city-to-city journeys.",
  },
  {
    icon: MapPin,
    t: "Half Day Dubai Tour",
    d: "Curated city sightseeing in comfort with a knowledgeable, professional driver.",
  },
  {
    icon: Clock,
    t: "Half Day Abu Dhabi Tour",
    d: "Enjoy a refined city experience with flexible timing and easy logistics.",
  },
  {
    icon: CarIcon,
    t: "Full Day Dubai Tour",
    d: "A complete day of premium touring across iconic destinations and landmarks.",
  },
  {
    icon: Star,
    t: "Full Day Abu Dhabi Tour",
    d: "Premium day travel to the capital with ceremony, comfort and convenience.",
  },
];

function Index() {
  useReveal();
  const heroes = ["rolls-royce-cullinan", "mercedes-g63", "rolls-royce-phantom"].map((s) =>
    cars.find((c) => c.slug === s)!,
  );
  return (
    <>
      <section className="relative h-screen min-h-[640px] overflow-hidden">
        {heroes.map((c) => (
          <div key={c.slug} className="hero-slide absolute inset-0">
            <img
              src={c.image}
              alt={c.name}
              className="animate-kenburns h-full w-full object-cover"
              width={1600}
              height={1008}
            />
          </div>
        ))}
        <div className="bg-veil absolute inset-0" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-24">
          <div className="eyebrow animate-reveal">Luxury Chauffeur Travel in Dubai & Abu Dhabi</div>
          <h1
            className="animate-reveal mt-6 max-w-4xl text-6xl leading-[0.95] text-on-image md:text-8xl"
            style={{ animationDelay: "0.15s" }}
          >
            Premium travel, <em className="text-gold-gradient">crafted</em> around your comfort.
          </h1>
          <p
            className="animate-reveal mt-6 max-w-xl text-on-image/85"
            style={{ animationDelay: "0.3s" }}
          >
            Executive airport transfers, private city tours and luxury chauffeur experiences
            designed for business and leisure across Dubai and Abu Dhabi.
          </p>
          <div
            className="animate-reveal mt-10 flex flex-wrap gap-4"
            style={{ animationDelay: "0.45s" }}
          >
            <Link
              to="/fleet"
              className="rounded-full bg-gold-gradient px-8 py-4 text-xs font-semibold uppercase tracking-[0.3em] text-primary-foreground shadow-gold transition-transform hover:-translate-y-0.5"
            >
              Explore the Fleet
            </Link>
            <a
              href={TEL}
              className="rounded-full border border-on-image/60 px-8 py-4 text-xs uppercase tracking-[0.3em] text-on-image transition-colors hover:border-gold hover:text-gold"
            >
              Call {PHONE}
            </a>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-10 max-w-3xl px-6">
        <SearchBox />
      </section>

      <div className="mt-12 overflow-hidden border-y bg-card py-5">
        <div className="animate-marquee flex w-max gap-16 whitespace-nowrap font-display text-2xl text-muted-foreground">
          {[...cars, ...cars].map((c, i) => (
            <span key={i}>
              {c.brand} <span className="text-gold">✦</span>
            </span>
          ))}
        </div>
      </div>

      <section className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-20 md:grid-cols-4">
        {[
          ["100+", "Vehicles"],
          ["7", "Emirates"],
          ["24/7", "Availability"],
          ["5000+", "VIP Clients"],
        ].map(([n, l]) => (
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
          <Link
            to="/fleet"
            className="text-xs uppercase tracking-[0.3em] text-gold hover:underline"
          >
            View all cars →
          </Link>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {cars.slice(0, 12).map((c) => (
            <CarCard key={c.slug} car={c} />
          ))}
        </div>
      </section>

      <section className="bg-sky py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="reveal flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="eyebrow">Tours & Entertainment</div>
              <h2 className="mt-4 text-5xl md:text-6xl">Unforgettable Experiences</h2>
              <p className="mt-4 max-w-xl text-muted-foreground">
                Desert safaris, yacht and dhow cruises, hot air balloons and curated city tours —
                all delivered with refined, chauffeur-led comfort.
              </p>
            </div>
            <Link
              to="/experiences"
              className="text-xs uppercase tracking-[0.3em] text-gold hover:underline"
            >
              All experiences →
            </Link>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {experiences.map((e) => (
              <a
                key={e.slug}
                href={waExperience(e.title)}
                target="_blank"
                rel="noreferrer"
                className="reveal group overflow-hidden rounded-2xl bg-card shadow-sm transition-all hover:-translate-y-1 hover:shadow-gold"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={e.image}
                    alt={e.title}
                    loading="lazy"
                    width={1600}
                    height={1008}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-2xl">{e.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{e.desc}</p>
                  <div className="mt-4 text-xs uppercase tracking-[0.3em] text-gold">
                    Book now →
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="relative my-20 h-[70vh] overflow-hidden">
        <img
          src={cars[6]!.image}
          alt="VIP chauffeur at Dubai private terminal"
          loading="lazy"
          className="animate-kenburns absolute inset-0 h-full w-full object-cover"
        />
        <div className="bg-veil absolute inset-0" />
        <div className="reveal relative mx-auto flex h-full max-w-7xl flex-col justify-center px-6">
          <div className="eyebrow">Private Terminal Service</div>
          <h2 className="mt-4 max-w-2xl text-5xl text-on-image md:text-7xl">
            Your chauffeur is already waiting.
          </h2>
          <a
            href={wa("I would like a VIP airport transfer.")}
            target="_blank"
            rel="noreferrer"
            className="mt-10 w-fit border border-gold px-8 py-4 text-xs uppercase tracking-[0.3em] text-gold transition-all hover:bg-gold hover:text-primary-foreground"
          >
            Reserve airport transfer
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="eyebrow reveal">What We Offer</div>
        <h2 className="reveal mt-4 text-5xl md:text-6xl">Services</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-4">
          {services.map((s, index) => (
            <div
              key={s.t}
              className={`reveal group rounded-[26px] border border-gold/10 bg-card p-8 shadow-[0_20px_40px_rgba(91,64,25,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-gold/20 ${index === services.length - 1 ? "md:col-span-2 bg-[#efe0ca]" : ""}`}
            >
              <s.icon
                className="h-8 w-8 text-gold transition-transform group-hover:scale-110"
                strokeWidth={1.2}
              />
              <h3 className="mt-6 text-2xl">{s.t}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <div className="eyebrow reveal">Dubai chauffeur expertise</div>
            <h2 className="reveal mt-4 text-5xl md:text-6xl">A smoother way to travel in Dubai</h2>
          </div>
          <div className="reveal space-y-5 text-base leading-8 text-muted-foreground">
            <p><strong className="text-foreground">Airport transfer in Dubai</strong> should feel effortless from the moment you land. LIMOVIA TOURISM plans flight-aware pickups with comfortable luggage space and a professional, discreet chauffeur at Dubai International and across the UAE.</p>
            <p>Travel <strong className="text-foreground">Dubai to Abu Dhabi</strong> with a private chauffeur for meetings, shopping, attractions or airport connections. Enjoy direct door-to-door travel to Sheikh Zayed Grand Mosque, Yas Island, Louvre Abu Dhabi and other destinations.</p>
            <p><strong className="text-foreground">Hourly chauffeur hire</strong> is ideal for business schedules, wedding arrivals, dinners and private sightseeing. Keep the same vehicle and driver for multiple stops while you work or relax.</p>
          </div>
        </div>
        <div className="mt-20">
          <div className="eyebrow reveal">Frequently asked questions</div>
          <h2 className="reveal mt-4 text-5xl">Chauffeur service FAQ</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {{
              "Do you offer 24/7 airport transfers?":
                "Yes. Dubai and Abu Dhabi airport pickups can be arranged around the clock, subject to confirmation.",
              "Can a chauffeur meet me at arrivals?":
                "Yes. Share your flight details and meet-and-greet preferences when requesting a quote.",
              "How much luggage can a vehicle carry?":
                "Capacity varies by vehicle. Tell us the luggage count and passenger total before booking.",
              "Do you provide Dubai–Abu Dhabi transfers?":
                "Yes. Private one-way and return journeys include flexible pickup and optional sightseeing stops.",
              "Can I hire a chauffeur hourly?":
                "Yes. Hourly and full-day chauffeur packages are available for business and leisure.",
              "Do you arrange wedding transport?":
                "Yes. Wedding cars and coordinated guest transfers can be planned in advance.",
              "How do I get an accurate quote?":
                "Send the pickup, destination, date, time, passengers and luggage details through WhatsApp.",
              "Can I change the pickup location?":
                "Usually, yes. Changes depend on route feasibility and availability; contact the team early.",
            } &&
              Object.entries({
                "Do you offer 24/7 airport transfers?": "Yes. Dubai and Abu Dhabi airport pickups can be arranged around the clock, subject to confirmation.",
                "Can a chauffeur meet me at arrivals?": "Yes. Share your flight details and meet-and-greet preferences when requesting a quote.",
                "How much luggage can a vehicle carry?": "Capacity varies by vehicle. Tell us the luggage count and passenger total before booking.",
                "Do you provide Dubai–Abu Dhabi transfers?": "Yes. Private one-way and return journeys include flexible pickup and optional sightseeing stops.",
                "Can I hire a chauffeur hourly?": "Yes. Hourly and full-day chauffeur packages are available for business and leisure.",
                "Do you arrange wedding transport?": "Yes. Wedding cars and coordinated guest transfers can be planned in advance.",
                "How do I get an accurate quote?": "Send the pickup, destination, date, time, passengers and luggage details through WhatsApp.",
                "Can I change the pickup location?": "Usually, yes. Changes depend on route feasibility and availability; contact the team early.",
              }).map(([q, a]) => (
                <details key={q} className="reveal group rounded-2xl border border-gold/10 bg-card p-6">
                  <summary className="cursor-pointer list-none text-lg font-medium">
                    <span className="mr-3 text-gold">+</span>
                    {q}
                  </summary>
                  <p className="mt-4 pl-7 text-sm leading-7 text-muted-foreground">{a}</p>
                </details>
              ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-24 md:grid-cols-3">
        {[
          [
            ShieldCheck,
            "Licensed & insured",
            "Professional drivers with deep UAE route knowledge.",
          ],
          [Clock, "Always on time", "24/7 availability with guaranteed punctual pickups."],
          [
            Star,
            "Trusted by thousands",
            "Five-star experiences built on discretion and reliability.",
          ],
        ].map(([I, t, d]) => {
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
