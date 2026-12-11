import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Users, Gauge, Zap, Cog, Check } from "lucide-react";
import { cars, waCar, TEL } from "@/lib/cars";
import { CarCard, useReveal } from "@/components/site";
import { buildPageMeta, getCarSchema } from "@/lib/seo";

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
    const d = `${n} chauffeur Dubai. Airport arrival, weddings, corporate travel and private city tours. ${car.seats} seats. Book on WhatsApp.`;

    const pageMeta = buildPageMeta({
      title: `${car.brand} ${car.name}`,
      description: d,
      path: `/fleet/${car.slug}`,
      image: car.image,
    });

    return {
      ...pageMeta,
      meta: [...pageMeta.meta, { property: "og:type", content: "product" }],
      scripts: [
        ...pageMeta.scripts,
        { type: "application/ld+json", children: JSON.stringify(getCarSchema(car)) },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="pt-40 text-center">
      <h1 className="text-4xl">Car not found</h1>
      <Link to="/fleet" className="mt-6 inline-block text-gold">
        Back to fleet
      </Link>
    </div>
  ),
  component: CarPage,
});

const locations = [
  "Dubai Downtown",
  "Dubai Marina",
  "Palm Jumeirah",
  "Business Bay",
  "DIFC",
  "JBR",
  "Al Barsha",
  "DXB Airport",
  "Abu Dhabi",
];

function CarPage() {
  const { car } = Route.useLoaderData();
  useReveal();
  const others = cars.filter((c) => c.slug !== car.slug).slice(0, 3);
  const full = `${car.brand} ${car.name}`;
  return (
    <>
      <section className="relative h-[58vh] min-h-[360px] max-h-[520px] overflow-hidden sm:h-[72vh] sm:min-h-[480px] sm:max-h-none md:h-[85vh] md:min-h-[560px]">
        <img
          key={car.slug}
          src={car.image}
          alt={`${full} chauffeur car Dubai`}
          width={1600}
          height={1008}
          className="animate-kenburns absolute inset-0 h-full w-full object-cover"
        />
        <div className="bg-veil absolute inset-0" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-8 sm:px-6 sm:pb-16">
          <Link
            to="/fleet"
            className="mb-4 text-[10px] uppercase tracking-[0.22em] text-on-image/80 hover:text-gold sm:mb-6 sm:text-xs sm:tracking-[0.3em]"
          >
            ← Fleet
          </Link>
          <div className="eyebrow animate-reveal text-[9px] sm:text-xs">
            {car.brand} · {car.category}
          </div>
          <h1 className="animate-reveal mt-3 text-3xl uppercase leading-tight text-on-image sm:mt-4 sm:text-5xl md:text-8xl">
            {car.name}
          </h1>
          <p className="animate-reveal mt-3 font-display text-lg italic text-gold-soft sm:mt-4 sm:text-2xl">
            {car.tagline}
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="grid grid-cols-2 gap-px bg-border md:grid-cols-4">
            {[
              [Cog, "Engine", car.engine],
              [Zap, "Power", `${car.hp} HP`],
              [Gauge, "0–100", car.speed],
              [Users, "Seats", `${car.seats}`],
            ].map(([I, l, v]) => {
              const Icon = I as typeof Cog;
              return (
                <div key={l as string} className="reveal bg-background p-6">
                  <Icon className="h-5 w-5 text-gold" strokeWidth={1.3} />
                  <div className="mt-4 text-xs uppercase tracking-[0.25em] text-muted-foreground">
                    {l as string}
                  </div>
                  <div className="mt-1 font-display text-2xl">{v as string}</div>
                </div>
              );
            })}
          </div>
          <div className="reveal mt-12">
            <div className="eyebrow">Included</div>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "Professional chauffeur service",
                "Airport transfers in Dubai & Abu Dhabi",
                "Private sightseeing with executive comfort",
                "24/7 booking support",
                "Luxury travel planning for tours and city transfers",
                "Discreet, premium UAE route guidance",
              ].map((x) => (
                <li key={x} className="flex items-center gap-3 text-sm">
                  <Check className="h-4 w-4 text-gold" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="reveal mt-12">
            <div className="eyebrow">Service locations</div>
            <div className="mt-6 flex flex-wrap gap-2">
              {locations.map((l) => (
                <span key={l} className="border px-4 py-2 text-xs text-muted-foreground">
                  {l}
                </span>
              ))}
            </div>
          </div>
        </div>

        <aside className="reveal h-fit border bg-card p-8 shadow-gold lg:sticky lg:top-28">
          <div className="eyebrow">Book this vehicle</div>
          <div className="mt-4 font-display text-4xl">Personal quote</div>
          <p className="mt-2 text-sm text-muted-foreground">
            From airport transfers to private sightseeing and executive city travel, we create the
            right luxury itinerary for you.
          </p>
          <a
            href={waCar(full, car.category)}
            target="_blank"
            rel="noreferrer"
            className="mt-8 block bg-gold-gradient py-4 text-center text-xs font-semibold uppercase tracking-[0.3em] text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            Get a Quote
          </a>
          <a
            href={TEL}
            className="mt-3 block border py-4 text-center text-xs uppercase tracking-[0.3em] hover:border-gold hover:text-gold"
          >
            Call now
          </a>
        </aside>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <h2 className="reveal text-4xl md:text-5xl">You may also like</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {others.map((c) => (
            <CarCard key={c.slug} car={c} />
          ))}
        </div>
      </section>
    </>
  );
}
