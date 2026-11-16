import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle, Phone } from "lucide-react";
import { PHONE, TEL, wa, cars } from "@/lib/cars";
import { SocialIcons } from "@/components/site";
import { buildPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () =>
    buildPageMeta({
      title: "Book a Chauffeur or Private Tour in Dubai",
      description:
        "Contact LIMOVIA TOURISM for luxury airport transfers, executive chauffeur service and private tours in Dubai and Abu Dhabi. WhatsApp or call +971 54 524 3668.",
      path: "/contact",
      image: "/og-image.svg",
      keywords: [
        "Book chauffeur Dubai",
        "private tour booking Dubai",
        "WhatsApp chauffeur UAE",
        "airport transfer booking UAE",
        "VIP transfer Dubai",
      ],
    }),
  component: Contact,
});

function Contact() {
  return (
    <section className="relative min-h-screen overflow-hidden">
      <img
        src={cars[2]!.image}
        alt="Luxury chauffeur car in Dubai"
        className="animate-kenburns absolute inset-0 h-full w-full object-cover opacity-15"
      />
      <div className="bg-sky absolute inset-0 opacity-80" />
      <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-40">
        <div className="eyebrow animate-reveal">Get in touch</div>
        <h1 className="animate-reveal mt-4 max-w-3xl text-6xl md:text-8xl">Ready when you are.</h1>
        <p className="animate-reveal mt-6 max-w-xl text-muted-foreground">
          Message us on WhatsApp or call directly — we respond within minutes, 24/7.
        </p>
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <a
            href={wa()}
            target="_blank"
            rel="noreferrer"
            className="animate-reveal group border bg-card/80 p-10 transition-all hover:border-gold hover:shadow-gold"
          >
            <MessageCircle className="h-8 w-8 text-whatsapp" strokeWidth={1.3} />
            <div className="mt-6 eyebrow">WhatsApp booking</div>
            <div className="mt-2 font-display text-4xl">{PHONE}</div>
            <div className="mt-6 text-xs uppercase tracking-[0.3em] text-muted-foreground group-hover:text-gold">
              Tap to chat →
            </div>
          </a>
          <a
            href={TEL}
            className="animate-reveal group border bg-card/80 p-10 transition-all hover:border-gold hover:shadow-gold"
            style={{ animationDelay: "0.1s" }}
          >
            <Phone className="h-8 w-8 text-gold" strokeWidth={1.3} />
            <div className="mt-6 eyebrow">Call directly</div>
            <div className="mt-2 font-display text-4xl">{PHONE}</div>
            <div className="mt-6 text-xs uppercase tracking-[0.3em] text-muted-foreground group-hover:text-gold">
              Available 24/7 →
            </div>
          </a>
        </div>
        <div className="mt-14">
          <div className="eyebrow mb-4">Follow us</div>
          <SocialIcons />
        </div>
      </div>
    </section>
  );
}
