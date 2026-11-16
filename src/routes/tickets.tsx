import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Ticket as TicketIcon, Check, MapPin } from "lucide-react";
import { tickets, waTicket } from "@/lib/cars";
import { useReveal } from "@/components/site";
import { buildPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/tickets")({
  head: () =>
    buildPageMeta({
      title: "Dubai & Abu Dhabi Attraction Tickets",
      description:
        "Book tickets for Burj Khalifa, Museum of the Future, Ferrari World, Yas Island attractions and more with chauffeur support in Dubai and Abu Dhabi.",
      path: "/tickets",
      image: "/og-image.svg",
      keywords: [
        "Burj Khalifa tickets Dubai",
        "Ferrari World Abu Dhabi tickets",
        "Museum of the Future tickets",
        "Dubai attraction tickets",
        "UAE tour tickets",
      ],
    }),
  component: Tickets,
});

function Tickets() {
  const [city, setCity] = useState(tickets[0]!.city);
  useReveal();
  const list = tickets.find((t) => t.city === city)!.items;
  return (
    <section className="bg-sky min-h-screen pb-24 pt-40">
      <div className="mx-auto max-w-7xl px-6">
        <div className="eyebrow animate-reveal">Attractions & Theme Parks</div>
        <h1 className="animate-reveal mt-4 text-6xl md:text-8xl">Book Tickets</h1>
        <p className="animate-reveal mt-6 max-w-2xl text-muted-foreground">
          Skip the queues. We arrange your tickets and private transfer — just tell us the date and
          number of guests.
        </p>
        <div className="mt-8 flex flex-wrap gap-6 text-sm">
          {["Instant WhatsApp confirmation", "Pickup from your hotel", "Best available rates"].map(
            (x) => (
              <span key={x} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-gold" />
                {x}
              </span>
            ),
          )}
        </div>
        <div className="mt-12 inline-flex rounded-full bg-card p-1 shadow-sm">
          {tickets.map((t) => (
            <button
              key={t.city}
              onClick={() => setCity(t.city)}
              className={`rounded-full px-8 py-3 text-xs uppercase tracking-[0.25em] transition-all ${city === t.city ? "bg-gold-gradient text-primary-foreground shadow-gold" : "text-muted-foreground hover:text-gold"}`}
            >
              {t.city}
            </button>
          ))}
        </div>
        <div key={city} className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((t) => (
            <div
              key={t.name}
              className="animate-reveal group flex flex-col overflow-hidden rounded-2xl border bg-card transition-all hover:-translate-y-1 hover:border-gold hover:shadow-gold"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={t.image}
                  alt={t.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-card/90 px-3 py-1 text-xs backdrop-blur">
                  <MapPin className="h-3 w-3 text-gold" />
                  {t.location}
                </span>
                {t.note && (
                  <span className="absolute right-3 top-3 rounded-full bg-gold-gradient px-3 py-1 text-xs text-primary-foreground">
                    {t.note}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-2xl leading-tight">{t.name}</h3>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">{t.desc}</p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="flex items-center gap-1 text-xs uppercase tracking-[0.2em] text-gold">
                    <TicketIcon className="h-4 w-4" />
                    Best rates
                  </span>
                  <a
                    href={waTicket(t.name, city, t.location)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full bg-gold-gradient px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground transition-transform hover:-translate-y-0.5"
                  >
                    Book
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
