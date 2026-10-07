import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Users, Gauge, Zap, Cog, Check } from "lucide-react";
import { cars, waCar, TEL } from "@/lib/cars";
import { CarCard, useReveal } from "@/components/site";

export const Route = createFileRoute("/fleet/$slug")({
  loader: ({ params }) => {
    const car = cars.find((c) => c.slug === params.slug);
    if (!car) throw notFound();
    return { car };
  },
  head: ({ loaderData }) => {
    const n = loaderData ? `${loaderData.car.brand} ${loaderData.car.name}` : "Luxury car";
    const d = loaderData ? `Rent the ${n} in Dubai with optional VIP chauffeur.` : "";
    return {
      meta: [
        { title: `${n} Rental Dubai | FD Dubai` },
        { name: "description", content: d },
        { property: "og:title", content: `${n} | FD Dubai` },
        { property: "og:description", content: d },
        { property: "og:type", content: "product" },
        ...(loaderData ? [{ property: "og:url", content: `https://fd-dubai-travel-tourism.lovable.app/fleet/${loaderData.car.slug}` }] : []),
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: loaderData ? [{ rel: "canonical", href: `https://fd-dubai-travel-tourism.lovable.app/fleet/${loaderData.car.slug}` }] : [],
      scripts: loaderData ? [{ type: "application/ld+json", children: JSON.stringify({
        "@context": "https://schema.org", "@type": "Product", name: n,
        brand: { "@type": "Brand", name: loaderData.car.brand },
        category: loaderData.car.category, description: `${loaderData.car.tagline} ${d}`,
        image: loaderData.car.image.startsWith("http") ? loaderData.car.image : `https://fd-dubai-travel-tourism.lovable.app${loaderData.car.image}`,
        url: `https://fd-dubai-travel-tourism.lovable.app/fleet/${loaderData.car.slug}`,
      }) }] : [],
    };
  },
  notFoundComponent: () => (
    <div className="pt-40 text-center"><h1 className="text-4xl">Car not found</h1><Link to="/fleet" className="mt-6 inline-block text-gold">Back to fleet</Link></div>
  ),
  component: CarPage,
});

const locations = ["Dubai Downtown", "Dubai Marina", "Palm Jumeirah", "Business Bay", "DIFC", "JBR", "Al Barsha", "DXB Airport", "Abu Dhabi"];

function CarPage() {
  const { car } = Route.useLoaderData();
  useReveal();
  const others = cars.filter((c) => c.slug !== car.slug).slice(0, 3);
  const full = `${car.brand} ${car.name}`;
  return (
    <>
      <section className="relative h-[85vh] min-h-[560px] overflow-hidden">
        <img key={car.slug} src={car.image} alt={full} width={1600} height={1008} className="animate-kenburns absolute inset-0 h-full w-full object-cover" />
        <div className="bg-veil absolute inset-0" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-16">
          <Link to="/fleet" className="mb-6 text-xs uppercase tracking-[0.3em] text-on-image/80 hover:text-gold">← Fleet</Link>
          <div className="eyebrow animate-reveal">{car.brand} · {car.category}</div>
          <h1 className="animate-reveal mt-4 text-5xl uppercase text-on-image md:text-8xl">{car.name}</h1>
          <p className="animate-reveal mt-4 font-display text-2xl italic text-gold-soft">{car.tagline}</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="grid grid-cols-2 gap-px bg-border md:grid-cols-4">
            {[[Cog, "Engine", car.engine], [Zap, "Power", `${car.hp} HP`], [Gauge, "0–100", car.speed], [Users, "Seats", `${car.seats}`]].map(([I, l, v]) => {
              const Icon = I as typeof Cog;
              return (
                <div key={l as string} className="reveal bg-background p-6">
                  <Icon className="h-5 w-5 text-gold" strokeWidth={1.3} />
                  <div className="mt-4 text-xs uppercase tracking-[0.25em] text-muted-foreground">{l as string}</div>
                  <div className="mt-1 font-display text-2xl">{v as string}</div>
                </div>
              );
            })}
          </div>
          <div className="reveal mt-12">
            <div className="eyebrow">Included</div>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {["Free delivery in Dubai", "Comprehensive insurance", "Optional suited chauffeur", "24/7 roadside assistance", "Daily, weekly & monthly plans", "Brand-new model year"].map((x) => (
                <li key={x} className="flex items-center gap-3 text-sm"><Check className="h-4 w-4 text-gold" />{x}</li>
              ))}
            </ul>
          </div>
          <div className="reveal mt-12">
            <div className="eyebrow">Delivery locations</div>
            <div className="mt-6 flex flex-wrap gap-2">
              {locations.map((l) => <span key={l} className="border px-4 py-2 text-xs text-muted-foreground">{l}</span>)}
            </div>
          </div>
        </div>

        <aside className="reveal h-fit border bg-card p-8 shadow-gold lg:sticky lg:top-28">
          <div className="eyebrow">Book this vehicle</div>
          <div className="mt-4 font-display text-4xl">Price on request</div>
          <p className="mt-2 text-sm text-muted-foreground">Daily, weekly and monthly options. With or without chauffeur — message us for the best offer.</p>
          <a href={waCar(full, car.category)} target="_blank" rel="noreferrer" className="mt-8 block bg-gold-gradient py-4 text-center text-xs font-semibold uppercase tracking-[0.3em] text-primary-foreground transition-transform hover:-translate-y-0.5">Book on WhatsApp</a>
          <a href={TEL} className="mt-3 block border py-4 text-center text-xs uppercase tracking-[0.3em] hover:border-gold hover:text-gold">Call now</a>
        </aside>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <h2 className="reveal text-4xl md:text-5xl">You may also like</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {others.map((c) => <CarCard key={c.slug} car={c} />)}
        </div>
      </section>
    </>
  );
}
