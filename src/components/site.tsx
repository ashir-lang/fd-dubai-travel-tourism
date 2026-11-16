import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Phone, MessageCircle, Menu, X } from "lucide-react";
import { PHONE, TEL, wa, SOCIAL } from "@/lib/cars";
import { SearchButton } from "./site-search";

const nav = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/fleet", label: "Fleet" },
  { to: "/experiences", label: "Experiences" },
  { to: "/tickets", label: "Tickets" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 40);
    f();
    window.addEventListener("scroll", f);
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "bg-background/95 border-b py-3 shadow-sm" : "bg-background/70 py-5"}`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex flex-col leading-none">
          <span className="font-display text-2xl tracking-[0.25em] text-gold-gradient drop-shadow-sm">
            LIMOVIA
          </span>
          <span className="text-[0.6rem] font-medium tracking-[0.45em] text-foreground/75">
            TOURISM
          </span>
        </Link>
        <nav className="hidden items-center gap-10 md:flex">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="text-xs uppercase tracking-[0.3em] text-muted-foreground transition-colors hover:text-gold"
              activeProps={{ className: "!text-gold" }}
            >
              {n.label}
            </Link>
          ))}
          <SearchButton />
          <a
            href={wa()}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-gold-gradient px-5 py-2.5 text-xs uppercase tracking-[0.3em] text-primary-foreground shadow-gold"
          >
            Book VIP
          </a>
        </nav>
        <div className="flex items-center gap-3 md:hidden">
          <SearchButton />
          <button className="text-gold" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <div className="animate-fade-in border-t bg-background px-6 py-6 md:hidden">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className="block py-3 font-display text-2xl"
            >
              {n.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-3">
        <div>
          <div className="font-display text-3xl tracking-[0.2em] text-gold-gradient drop-shadow-sm">
            LIMOVIA
          </div>
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">
            Luxury chauffeur service, airport transfers and private tours across Dubai and Abu
            Dhabi.
          </p>
        </div>
        <div className="text-sm">
          <div className="eyebrow mb-4">Contact</div>
          <a href={TEL} className="block py-1 hover:text-gold">
            {PHONE}
          </a>
          <a href={wa()} target="_blank" rel="noreferrer" className="block py-1 hover:text-gold">
            WhatsApp 24/7
          </a>
        </div>
        <div className="text-sm">
          <div className="eyebrow mb-4">Follow</div>
          <SocialIcons />
        </div>
      </div>
      <div className="border-t py-6 text-center text-xs tracking-widest text-muted-foreground">
        © {new Date().getFullYear()} LIMOVIA TOURISM
      </div>
    </footer>
  );
}

export function FloatingContact() {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      <a
        href={TEL}
        aria-label="Call us"
        className="grid h-12 w-12 place-items-center rounded-full bg-gold text-primary-foreground shadow-gold transition-transform hover:scale-110"
      >
        <Phone className="h-5 w-5" />
      </a>
      <a
        href={wa()}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="grid h-14 w-14 place-items-center rounded-full bg-whatsapp text-primary-foreground shadow-gold transition-transform hover:scale-110"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
    </div>
  );
}

export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  });
}

export function CarCard({ car }: { car: import("@/lib/cars").Car }) {
  return (
    <Link
      to="/fleet/$slug"
      params={{ slug: car.slug }}
      className="group reveal luxury-card block overflow-hidden bg-card transition-all duration-500"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={car.image}
          alt={`${car.brand} ${car.name}`}
          loading="lazy"
          width={1600}
          height={1008}
          className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-110"
        />
        <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-background/75 px-3 py-1 text-[0.6rem] uppercase tracking-[0.3em] text-gold backdrop-blur-sm">
          {car.category}
        </span>
      </div>
      <div className="p-6">
        <div className="eyebrow">{car.brand}</div>
        <h3 className="mt-2 text-3xl text-foreground">{car.name}</h3>
        <div className="mt-5 flex items-end justify-between border-t border-border/70 pt-5">
          <div>
            <div className="text-xs text-muted-foreground">
              {car.seats} seats · {car.hp} HP
            </div>
            <div className="font-display text-xl text-gold">Book on request</div>
          </div>
          <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground transition-colors group-hover:text-gold">
            Details →
          </span>
        </div>
      </div>
    </Link>
  );
}

function Fb() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
      <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8z" />
    </svg>
  );
}
function Ig() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}
function Tt() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
      <path d="M16 3c.3 2.2 1.8 3.8 4 4v3.2c-1.5 0-2.9-.4-4-1.2V15a6 6 0 1 1-6-6v3.3a2.7 2.7 0 1 0 2.7 2.7V3H16z" />
    </svg>
  );
}
function Wa() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7a11.6 11.6 0 0 1-4.6-4.1c-.4-.5-1.1-1.6-1.1-3s.8-2.1 1-2.4c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.2.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.4.1.1.1.6-.1 1.2z" />
    </svg>
  );
}

export function SocialIcons() {
  const items = [
    { href: SOCIAL.facebook, label: "Facebook", Icon: Fb, cls: "" },
    { href: SOCIAL.instagram, label: "Instagram", Icon: Ig, cls: "" },
    { href: SOCIAL.tiktok, label: "TikTok", Icon: Tt, cls: "" },
    { href: wa(), label: "WhatsApp", Icon: Wa, cls: "" },
  ];
  return (
    <div className="flex gap-3">
      {items.map(({ href, label, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
          className="grid h-11 w-11 place-items-center rounded-full border border-gold/40 bg-card text-gold transition-all hover:-translate-y-1 hover:bg-gold hover:text-primary-foreground hover:shadow-gold"
        >
          <Icon />
        </a>
      ))}
    </div>
  );
}
