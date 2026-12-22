import { Link, createFileRoute } from "@tanstack/react-router";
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
      keywords: [
        "Dubai luxury chauffeur fleet",
        "Mercedes V-Class Dubai chauffeur",
        "Cadillac Escalade airport transfer Dubai",
        "Mercedes S-Class with driver Dubai",
        "VIP SUV rental with driver UAE",
      ],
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
    <section className="mx-auto max-w-7xl px-4 pb-24 pt-32 md:px-6 md:pt-40">
      <div className="eyebrow animate-reveal">The Collection</div>
      <h1 className="animate-reveal mt-3 text-4xl md:mt-4 md:text-8xl">Our Fleet</h1>

      <div className="mt-6 flex items-center justify-between rounded-[18px] border border-[#185b78]/12 bg-white p-2 shadow-[0_10px_30px_-22px_rgba(24,91,120,.5)] sm:mt-8 sm:rounded-[22px] sm:p-3">
        <button type="button" onClick={() => move(-1)} aria-label="Previous vehicle" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#185b78]/20 text-[#185b78] sm:h-11 sm:w-11"><ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" /></button>
        <div ref={scroller} className="fleet-clock-scroll flex min-w-0 flex-1 gap-2 overflow-x-auto px-2 py-1 sm:px-3">
          {list.map((car, index) => (
            <button
              key={car.slug}
              data-fleet-card
              type="button"
              onClick={() => setActive(index)}
              onMouseEnter={() => setActive(index)}
              className={`flex min-w-[118px] snap-center flex-col items-center rounded-xl px-2 py-1.5 text-center transition-all sm:min-w-[150px] sm:rounded-2xl sm:px-3 sm:py-2 ${safeActive === index ? "scale-105 bg-[#17262b] text-white shadow-lg" : "bg-[#edf4f5] text-[#17262b] hover:bg-[#dbecee]"}`}
            >
              <img src={car.image} alt="" className="h-12 w-full rounded-lg object-cover sm:h-16 sm:rounded-xl" />
              <span className="mt-1.5 text-[10px] font-bold leading-tight sm:mt-2 sm:text-[11px]">{car.name}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => move(1)} aria-label="Next vehicle" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#185b78]/20 text-[#185b78] sm:h-11 sm:w-11"><ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" /></button>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-3 md:mt-8 md:flex-wrap">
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
        <div className="mt-6 grid overflow-hidden rounded-[20px] border border-[#185b78]/15 bg-white shadow-[0_24px_70px_-42px_rgba(24,91,120,.42)] sm:mt-8 sm:rounded-[28px] lg:grid-cols-[1.35fr_.65fr]">
          <div className="relative h-[220px] bg-[#edf4f5] sm:h-[300px] md:h-[470px] md:min-h-[470px]">
            <img src={selected.image} alt={`${selected.brand} ${selected.name} chauffeur`} className="h-full w-full object-cover" />
            <div className="absolute left-3 top-3 rounded-full border border-white/50 bg-white/85 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-[#185b78] backdrop-blur sm:left-5 sm:top-5 sm:px-4 sm:py-2 sm:text-[10px] sm:tracking-[0.22em]">
              {selected.category}
            </div>
          </div>
          <div className="flex flex-col justify-between p-5 sm:p-7 md:p-10">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#2a91ad] sm:text-xs sm:tracking-[0.28em]">{selected.brand}</div>
              <h2 className="mt-2 text-3xl text-[#17262b] sm:mt-3 sm:text-4xl md:text-5xl">{selected.name}</h2>
              <p className="mt-3 text-sm leading-6 text-[#68777b] sm:mt-4 sm:leading-7">{selected.tagline}</p>
              <div className="mt-5 grid grid-cols-3 gap-2 sm:mt-7 sm:gap-3">
                <div className="rounded-xl bg-[#edf4f5] p-2.5 text-center sm:rounded-2xl sm:p-3"><strong className="block text-sm text-[#17262b] sm:text-base">{selected.seats}</strong><span className="text-[9px] uppercase text-[#68777b] sm:text-[10px]">Seats</span></div>
                <div className="rounded-xl bg-[#edf4f5] p-2.5 text-center sm:rounded-2xl sm:p-3"><strong className="block text-sm text-[#17262b] sm:text-base">{selected.hp}</strong><span className="text-[9px] uppercase text-[#68777b] sm:text-[10px]">HP</span></div>
                <div className="rounded-xl bg-[#edf4f5] p-2.5 text-center sm:rounded-2xl sm:p-3"><strong className="block text-sm text-[#17262b] sm:text-base">{selected.speed}</strong><span className="text-[9px] uppercase text-[#68777b] sm:text-[10px]">0–100</span></div>
              </div>
            </div>
            <Link to="/book" search={{ car: selected.slug }} className="mt-6 rounded-full bg-[#17262b] px-5 py-3.5 text-center text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#2a91ad] sm:mt-8 sm:px-6 sm:py-4 sm:tracking-[0.18em]">
              Book this vehicle
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
