import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle, Phone } from "lucide-react";
import { PHONE, TEL, wa, cars } from "@/lib/cars";
import { SocialIcons } from "@/components/site";
import { buildPageMeta } from "@/lib/seo";
import { useState } from "react";
import { trackWhatsApp } from "@/lib/analytics";
import { createServerInquiry } from "@/lib/booking-store";

export const Route = createFileRoute("/contact")({
  head: () =>
    buildPageMeta({
      title: "Book a Chauffeur or Private Tour in Dubai",
      description:
        "Contact LIMOVIA TOURISM for luxury airport transfers, executive chauffeur service and private tours in Dubai and Abu Dhabi. WhatsApp or call +971 54 524 3668.",
      path: "/contact",
      image: "/og-image.png",
    }),
  component: Contact,
});

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [form, setForm] = useState({
    name: "",
    phone: "",
    service: "Airport transfer",
    date: "",
    pickup: "",
    destination: "",
    passengers: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void createServerInquiry({
      data: {
        name: formData.name,
        email: formData.email,
        message: formData.message,
        source: "contact_page",
      },
    }).catch(() => undefined);
    const message = `Hello LIMOVIA TOURISM, feedback:\n\nName: ${formData.name}\nEmail: ${formData.email}\n\nMessage: ${formData.message}`;
    trackWhatsApp("contact_feedback");
    window.open(wa(message), "_blank", "noopener,noreferrer");
  };

  const submitQuote = (event: React.FormEvent) => {
    event.preventDefault();
    const message = `Hello LIMOVIA TOURISM, I would like a quote.\n\nName: ${form.name}\nPhone: ${form.phone}\nService: ${form.service}\nDate/time: ${form.date}\nPickup: ${form.pickup}\nDestination: ${form.destination}\nPassengers: ${form.passengers}`;
    trackWhatsApp("quote_form");
    window.open(wa(message), "_blank", "noopener,noreferrer");
  };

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
        <form onSubmit={submitQuote} className="mt-14 rounded-[30px] border border-gold/20 bg-card/90 p-6 shadow-gold md:p-10">
          <div className="eyebrow">Request a quote</div>
          <h2 className="mt-3 text-4xl">Tell us your itinerary</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {([
              ["name", "Full name", "text"], ["phone", "Phone / WhatsApp", "tel"], ["date", "Date & time", "datetime-local"],
              ["pickup", "Pickup location", "text"], ["destination", "Destination", "text"], ["passengers", "Passengers", "number"],
            ] as const).map(([key, label, type]) => (
              <label key={key} className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}
                <input required min={type === "number" ? 1 : undefined} type={type} value={form[key]} onChange={(e) => setForm((current) => ({ ...current, [key]: e.target.value }))} className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground outline-none focus:border-gold" />
              </label>
            ))}
            <label className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Service
              <select value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground outline-none focus:border-gold">
                <option>Airport transfer</option><option>Hourly chauffeur</option><option>Dubai–Abu Dhabi</option><option>Wedding transfer</option><option>Private tour</option>
              </select>
            </label>
          </div>
          <button type="submit" className="mt-8 w-full rounded-full bg-gold-gradient px-8 py-4 text-xs font-semibold uppercase tracking-[0.25em] text-primary-foreground">Get my WhatsApp quote</button>
        </form>
        <form onSubmit={handleSubmit} className="mt-8 rounded-[24px] border border-gold/20 bg-card/90 p-5 shadow-gold md:p-8">
          <div className="eyebrow">Customer feedback</div>
          <h2 className="mt-2 text-2xl md:text-3xl">Share your experience</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Name
              <input required name="name" value={formData.name} onChange={handleChange} className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground outline-none focus:border-gold" />
            </label>
            <label className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Email
              <input required type="email" name="email" value={formData.email} onChange={handleChange} className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground outline-none focus:border-gold" />
            </label>
            <label className="text-xs uppercase tracking-[0.18em] text-muted-foreground sm:col-span-2">
              Feedback
              <textarea required name="message" value={formData.message} onChange={handleChange} rows={4} className="mt-2 w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground outline-none focus:border-gold" />
            </label>
          </div>
          <button type="submit" className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#1f8a5b] px-6 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white">
            <MessageCircle className="h-4 w-4" /> Send feedback on WhatsApp
          </button>
        </form>

        <div className="mt-8 grid grid-cols-2 gap-3 md:gap-6">
          <a
            href={wa()}
            target="_blank"
            rel="noreferrer"
            className="animate-reveal group rounded-2xl border bg-card/80 p-4 text-center transition-all hover:border-gold hover:shadow-gold sm:p-8 md:p-10"
            onClick={() => trackWhatsApp("contact_whatsapp")}
          >
            <MessageCircle className="mx-auto h-7 w-7 text-whatsapp sm:h-8 sm:w-8" strokeWidth={1.3} />
            <div className="mt-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground sm:mt-6 sm:text-xs sm:tracking-[0.3em]">WhatsApp</div>
            <div className="mt-1 text-sm font-semibold sm:mt-2 sm:text-2xl md:font-display md:text-4xl">{PHONE}</div>
          </a>
          <a
            href={TEL}
            className="animate-reveal group rounded-2xl border bg-card/80 p-4 text-center transition-all hover:border-gold hover:shadow-gold sm:p-8 md:p-10"
            style={{ animationDelay: "0.1s" }}
          >
            <Phone className="mx-auto h-7 w-7 text-gold sm:h-8 sm:w-8" strokeWidth={1.3} />
            <div className="mt-3 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground sm:mt-6 sm:text-xs sm:tracking-[0.3em]">Call directly</div>
            <div className="mt-1 text-sm font-semibold sm:mt-2 sm:text-2xl md:font-display md:text-4xl">{PHONE}</div>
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
