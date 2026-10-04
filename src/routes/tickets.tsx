import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Ticket as TicketIcon, Check } from "lucide-react";
import { tickets, wa } from "@/lib/cars";
import { useReveal } from "@/components/site";

export const Route = createFileRoute("/tickets")({
  head: () => ({
    meta: [
      { title: "Attraction Tickets Dubai & Abu Dhabi | FD Dubai" },
      { name: "description", content: "Book tickets for Burj Khalifa, Museum of the Future, Ferrari World, Warner Bros. World, Global Village and more — with private transfer." },
      { property: "og:title", content: "Attraction Tickets | FD Dubai" },
      { property: "og:description", content: "Burj Khalifa, Ferrari World, Global Village and more — book on WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
        <p className="animate-reveal mt-6 max-w-2xl text-muted-foreground">Skip the queues. We arrange your tickets and private transfer — just tell us the date and number of guests.</p>
        <div className="mt-8 flex flex-wrap gap-6 text-sm">
          {["Instant WhatsApp confirmation", "Pickup from your hotel", "Best available rates"].map((x) => (
            <span key={x} className="flex items-center gap-2"><Check className="h-4 w-4 text-gold" />{x}</span>
          ))}
        </div>
        <div className="mt-12 inline-flex rounded-full bg-card p-1 shadow-sm">
          {tickets.map((t) => (
            <button key={t.city} onClick={() => setCity(t.city)} className={`rounded-full px-8 py-3 text-xs uppercase tracking-[0.25em] transition-all ${city === t.city ? "bg-gold-gradient text-primary-foreground shadow-gold" : "text-muted-foreground hover:text-gold"}`}>{t.city}</button>
          ))}
        </div>
        <div key={city} className="mt-10 grid gap-5 md:grid-cols-2">
          {list.map((t) => (
            <div key={t.name} className="animate-reveal group flex items-center gap-5 rounded-2xl border bg-card p-6 transition-all hover:-translate-y-1 hover:border-gold hover:shadow-gold">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gold-soft text-gold"><TicketIcon className="h-6 w-6" strokeWidth={1.5} /></div>
              <div className="min-w-0 flex-1">
                <h3 className="text-2xl leading-tight">{t.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{t.desc}</p>
                {t.note && <span className="mt-2 inline-block rounded-full bg-secondary px-3 py-0.5 text-xs text-secondary-foreground">{t.note}</span>}
              </div>
              <a href={wa(`I would like to book tickets for ${t.name} (${city}).`)} target="_blank" rel="noreferrer" className="shrink-0 rounded-full bg-gold-gradient px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground transition-transform hover:-translate-y-0.5">Book</a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
