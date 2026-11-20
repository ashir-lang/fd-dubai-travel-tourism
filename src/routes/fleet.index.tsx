import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { cars } from "@/lib/cars";
import { CarCard, useReveal } from "@/components/site";
import { buildPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/fleet/")({
  head: () =>
    buildPageMeta({
      title: "Luxury Chauffeur Fleet in Dubai & Abu Dhabi",
      description:
        "Explore the premium fleet of chauffeur-driven luxury vehicles for airport transfers, executive travel, business trips and private tours in Dubai and Abu Dhabi.",
      path: "/fleet",
      image: "/og-image.png",
      keywords: [
        "luxury chauffeur fleet Dubai",
        "private car hire UAE",
        "VIP airport transfer Dubai",
        "BMW 7 Series chauffeur",
        "Rolls Royce Dubai",
        "Mercedes S Class chauffeur",
      ],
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
          <button
            key={x}
            onClick={() => setB(x)}
            className={`border px-5 py-2 text-xs uppercase tracking-[0.25em] transition-all ${b === x ? "border-gold bg-gold text-primary-foreground" : "text-muted-foreground hover:border-gold hover:text-gold"}`}
          >
            {x}
          </button>
        ))}
      </div>
      <div key={b} className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => (
          <CarCard key={c.slug} car={c} />
        ))}
      </div>
    </section>
  );
}
