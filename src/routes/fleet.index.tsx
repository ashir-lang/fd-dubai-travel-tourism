import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { cars } from "@/lib/cars";
import { CarCard, useReveal } from "@/components/site";

export const Route = createFileRoute("/fleet/")({
  head: () => ({
    meta: [
      { title: "Luxury Chauffeur Fleet | LIMOVIA TOURISM" },
      { name: "description", content: "Luxury chauffeur-driven vehicles for Dubai and Abu Dhabi airport transfers, city tours and executive travel." },
      { property: "og:title", content: "Luxury Fleet | LIMOVIA TOURISM" },
      { property: "og:description", content: "Premium chauffeur transport across Dubai and Abu Dhabi in luxury vehicles." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://vip-dream-car-showcase.lovable.app/fleet" },
    ],
    links: [{ rel: "canonical", href: "https://vip-dream-car-showcase.lovable.app/fleet" }],
  }),
  component: Fleet,
});

function Fleet() {
  const brands = ["All", ...Array.from(new Set(cars.map((c) => c.brand)))];
  const [b, setB] = useState("All");
  useReveal();
  const list = b === "All" ? cars : cars.filter((c) => c.brand === b);
  return (
    <section className="mx-auto max-w-7xl px-6 pb-24 pt-40">
      <div className="eyebrow animate-reveal">The Collection</div>
      <h1 className="animate-reveal mt-4 text-6xl md:text-8xl">Our Fleet</h1>
      <div className="mt-10 flex flex-wrap gap-3">
        {brands.map((x) => (
          <button key={x} onClick={() => setB(x)} className={`border px-5 py-2 text-xs uppercase tracking-[0.25em] transition-all ${b === x ? "border-gold bg-gold text-primary-foreground" : "text-muted-foreground hover:border-gold hover:text-gold"}`}>
            {x}
          </button>
        ))}
      </div>
      <div key={b} className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => <CarCard key={c.slug} car={c} />)}
      </div>
    </section>
  );
}
