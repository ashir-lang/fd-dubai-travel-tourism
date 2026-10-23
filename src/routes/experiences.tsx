import { createFileRoute } from "@tanstack/react-router";
import { experiences, waExperience } from "@/lib/cars";
import { useReveal } from "@/components/site";

export const Route = createFileRoute("/experiences")({
  head: () => ({
    meta: [
      { title: "Private Tours & Experiences | LIMOVIA TOURISM" },
      { name: "description", content: "Desert safaris, yacht cruises, hot air balloons and private city tours across Dubai and Abu Dhabi." },
      { property: "og:title", content: "Dubai Experiences & Entertainment | LIMOVIA TOURISM" },
      { property: "og:description", content: "Luxury day tours, desert adventures and upscale travel experiences across the UAE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://vip-dream-car-showcase.lovable.app/experiences" },
    ],
    links: [{ rel: "canonical", href: "https://vip-dream-car-showcase.lovable.app/experiences" }],
  }),
  component: Experiences,
});

function Experiences() {
  useReveal();
  return (
    <section className="bg-sky pb-24 pt-40">
      <div className="mx-auto max-w-7xl px-6">
        <div className="eyebrow animate-reveal">Tours & Entertainment</div>
        <h1 className="animate-reveal mt-4 text-6xl md:text-8xl">Experiences</h1>
        <p className="animate-reveal mt-6 max-w-2xl text-muted-foreground">Everything you need for an unforgettable stay in the UAE — with comfortable private transport included.</p>
        <div className="mt-16 space-y-16">
          {experiences.map((e, i) => (
            <div key={e.slug} className={`reveal grid items-center gap-10 md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
              <div className="overflow-hidden rounded-3xl shadow-gold">
                <img src={e.image} alt={e.title} loading="lazy" width={1600} height={1008} className="aspect-[16/10] w-full object-cover transition-transform duration-700 hover:scale-105" />
              </div>
              <div>
                <div className="eyebrow">0{i + 1}</div>
                <h2 className="mt-3 text-5xl">{e.title}</h2>
                <p className="mt-4 text-muted-foreground">{e.desc}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {e.tags.map((t) => <span key={t} className="rounded-full bg-card px-4 py-1.5 text-xs text-accent">{t}</span>)}
                </div>
                <a href={waExperience(e.title)} target="_blank" rel="noreferrer" className="mt-8 inline-block rounded-full bg-gold-gradient px-8 py-4 text-xs font-semibold uppercase tracking-[0.3em] text-primary-foreground shadow-gold transition-transform hover:-translate-y-0.5">Book on WhatsApp</a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
