import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { cars } from "@/lib/cars";
import { CarCard, useReveal } from "@/components/site";

export const Route = createFileRoute("/fleet/")({
  head: () => ({
    meta: [
      { title: "Luxury Fleet — Rolls-Royce, Maybach, Lamborghini | FD Dubai" },
      { name: "description", content: "Browse our VIP fleet of Rolls-Royce, Maybach, Ferrari, Lamborghini, Bentley and more for rent with chauffeur in Dubai." },
      { property: "og:title", content: "Luxury Fleet | FD Dubai" },
      { property: "og:description", content: "Rolls-Royce, Maybach, Ferrari, Lamborghini, Bentley and more in Dubai." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://fd-dubai-travel-tourism.lovable.app/fleet" },
    ],
    links: [{ rel: "canonical", href: "https://fd-dubai-travel-tourism.lovable.app/fleet" }],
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
