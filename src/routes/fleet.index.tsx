import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cars, waCar } from "@/lib/cars";
import { useReveal } from "@/components/site";
import { buildPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/fleet/")({
  head: () =>
    buildPageMeta({
      title: "Luxury Chauffeur Fleet in Dubai & Abu Dhabi",
      description:
        "Explore the premium fleet of chauffeur-driven luxury vehicles for airport transfers, executive travel, business trips and private tours in Dubai and Abu Dhabi.",
      path: "/fleet",
      image: "/og-image.png",
      noIndex: false,
    }),
  component: Fleet,
});

function Fleet() {
  const brands = ["All", ...Array.from(new Set(cars.map((c) => c.brand)))];
  const [b, setB] = useState("All");
  const [active, setActive] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  useReveal();
  const list = b === "All" ? cars : cars.filter((c) => c.brand === b);
  const safeActive = Math.min(active, Math.max(list.length - 1, 0));
  const selected = list[safeActive];

  const selectBrand = (brand: string) => {
    setB(brand);
    setActive(0);
    scroller.current?.scrollTo({ left: 0, behavior: "smooth" });
  };

  const move = (direction: number) => {
    const next = (safeActive + direction + list.length) % list.length;
    setActive(next);
    scroller.current?.querySelectorAll<HTMLButtonElement>("[data-fleet-card]")[next]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  return (
    <section className="mx-auto max-w-7xl px-5 pb-24 pt-40 md:px-6">
      <div className="eyebrow animate-reveal">The Collection</div>
      <h1 className="animate-reveal mt-4 text-5xl md:text-8xl">Our Fleet</h1>

      <div className="mt-8 flex items-center justify-between rounded-[22px] border border-[#185b78]/12 bg-white p-3 shadow-[0_10px_30px_-22px_rgba(24,91,120,.5)]">
        <button type="button" onClick={() => move(-1)} aria-label="Previous vehicle" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#185b78]/20 text-[#185b78]"><ChevronLeft className="h-5 w-5" /></button>
        <div ref={scroller} className="fleet-clock-scroll flex min-w-0 flex-1 gap-2 overflow-x-auto px-3 py-1">
          {list.map((car, index) => (
            <button
              key={car.slug}
              data-fleet-card
              type="button"
              onClick={() => setActive(index)}
              onMouseEnter={() => setActive(index)}
              className={`flex min-w-[150px] snap-center flex-col items-center rounded-2xl px-3 py-2 text-center transition-all ${safeActive === index ? "scale-105 bg-[#17262b] text-white shadow-lg" : "bg-[#edf4f5] text-[#17262b] hover:bg-[#dbecee]"}`}
            >
              <img src={car.image} alt="" className="h-16 w-full rounded-xl object-cover" />
              <span className="mt-2 text-[11px] font-bold leading-tight">{car.name}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => move(1)} aria-label="Next vehicle" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#185b78]/20 text-[#185b78]"><ChevronRight className="h-5 w-5" /></button>
      </div>

      <div className="mt-8 flex gap-2 overflow-x-auto pb-3 md:flex-wrap">
        {brands.map((x) => (
          <button
            key={x}
            onClick={() => selectBrand(x)}
            className={`whitespace-nowrap rounded-full border px-5 py-2 text-xs uppercase tracking-[0.18em] transition-all ${b === x ? "border-[#185b78] bg-[#185b78] text-white" : "border-[#185b78]/20 bg-white text-[#5c6a70] hover:border-[#185b78]"}`}
          >
            {x}
          </button>
        ))}
      </div>

      {selected && (
        <div className="mt-8 grid overflow-hidden rounded-[28px] border border-[#185b78]/15 bg-white shadow-[0_24px_70px_-42px_rgba(24,91,120,.42)] lg:grid-cols-[1.35fr_.65fr]">
          <div className="relative min-h-[300px] bg-[#edf4f5] md:min-h-[470px]">
            <img src={selected.image} alt={`${selected.brand} ${selected.name} chauffeur`} className="h-full w-full object-cover" />
            <div className="absolute left-5 top-5 rounded-full border border-white/50 bg-white/85 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#185b78] backdrop-blur">
              {selected.category}
            </div>
          </div>
          <div className="flex flex-col justify-between p-7 md:p-10">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.28em] text-[#2a91ad]">{selected.brand}</div>
              <h2 className="mt-3 text-4xl text-[#17262b] md:text-5xl">{selected.name}</h2>
              <p className="mt-4 text-sm leading-7 text-[#68777b]">{selected.tagline}</p>
              <div className="mt-7 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[#edf4f5] p-3 text-center"><strong className="block text-[#17262b]">{selected.seats}</strong><span className="text-[10px] uppercase text-[#68777b]">Seats</span></div>
                <div className="rounded-2xl bg-[#edf4f5] p-3 text-center"><strong className="block text-[#17262b]">{selected.hp}</strong><span className="text-[10px] uppercase text-[#68777b]">HP</span></div>
                <div className="rounded-2xl bg-[#edf4f5] p-3 text-center"><strong className="block text-[#17262b]">{selected.speed}</strong><span className="text-[10px] uppercase text-[#68777b]">0–100</span></div>
              </div>
            </div>
            <a href={`/quote?vehicle=${encodeURIComponent(`${selected.brand} ${selected.name}`)}`} className="mt-8 rounded-full bg-[#17262b] px-6 py-4 text-center text-xs font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#2a91ad]">
              Book this vehicle
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
