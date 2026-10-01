import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Phone, MessageCircle, Menu, X } from "lucide-react";
import { PHONE, TEL, wa } from "@/lib/cars";

const nav = [
  { to: "/", label: "Home" },
  { to: "/fleet", label: "Fleet" },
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
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "bg-background/90 border-b py-3" : "py-6"}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex flex-col leading-none">
          <span className="font-display text-2xl tracking-[0.2em] text-gold-gradient">FD DUBAI</span>
          <span className="text-[0.6rem] tracking-[0.4em] text-muted-foreground">TRAVEL & TOURISM</span>
        </Link>
        <nav className="hidden items-center gap-10 md:flex">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: n.to === "/" }} className="text-xs uppercase tracking-[0.3em] text-muted-foreground transition-colors hover:text-gold" activeProps={{ className: "!text-gold" }}>
              {n.label}
            </Link>
          ))}
          <a href={wa()} target="_blank" rel="noreferrer" className="border border-gold px-5 py-2.5 text-xs uppercase tracking-[0.3em] text-gold transition-all hover:bg-gold hover:text-primary-foreground">
            Book VIP
          </a>
        </nav>
        <button className="md:hidden text-gold" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="animate-fade-in border-t bg-background px-6 py-6 md:hidden">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block py-3 font-display text-2xl">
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
          <div className="font-display text-3xl tracking-[0.2em] text-gold-gradient">FD DUBAI</div>
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">Luxury car lift, VIP chauffeur, airport transfers and private tours across all seven Emirates.</p>
        </div>
        <div className="text-sm">
          <div className="eyebrow mb-4">Contact</div>
          <a href={TEL} className="block py-1 hover:text-gold">{PHONE}</a>
          <a href={wa()} target="_blank" rel="noreferrer" className="block py-1 hover:text-gold">WhatsApp 24/7</a>
        </div>
        <div className="text-sm">
          <div className="eyebrow mb-4">Follow</div>
          <a href="https://www.facebook.com/profile.php?id=61594229963160" target="_blank" rel="noreferrer" className="block py-1 hover:text-gold">Facebook</a>
          <a href="https://www.instagram.com/prime_ride_in_dubai/reels/" target="_blank" rel="noreferrer" className="block py-1 hover:text-gold">Instagram</a>
          <span className="block py-1 text-muted-foreground">TikTok — coming soon</span>
        </div>
      </div>
      <div className="border-t py-6 text-center text-xs tracking-widest text-muted-foreground">© {new Date().getFullYear()} FD DUBAI TRAVEL & TOURISM</div>
    </footer>
  );
}

export function FloatingContact() {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      <a href={TEL} aria-label="Call us" className="grid h-12 w-12 place-items-center rounded-full bg-gold text-primary-foreground shadow-gold transition-transform hover:scale-110">
        <Phone className="h-5 w-5" />
      </a>
      <a href={wa()} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="grid h-14 w-14 place-items-center rounded-full bg-whatsapp text-primary-foreground shadow-gold transition-transform hover:scale-110">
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
    <Link to="/fleet/$slug" params={{ slug: car.slug }} className="group reveal block overflow-hidden border bg-card transition-all duration-500 hover:border-gold hover:shadow-gold">
      <div className="relative aspect-[16/10] overflow-hidden">
        <img src={car.image} alt={`${car.brand} ${car.name}`} loading="lazy" width={1600} height={1008} className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-110" />
        <span className="absolute left-4 top-4 bg-background/80 px-3 py-1 text-[0.6rem] uppercase tracking-[0.3em] text-gold">{car.category}</span>
      </div>
      <div className="p-6">
        <div className="eyebrow">{car.brand}</div>
        <h3 className="mt-2 text-3xl">{car.name}</h3>
        <div className="mt-5 flex items-end justify-between border-t pt-5">
          <div>
            <div className="text-xs text-muted-foreground">From / day</div>
            <div className="font-display text-2xl text-gold">AED {car.price.toLocaleString()}</div>
          </div>
          <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground transition-colors group-hover:text-gold">Details →</span>
        </div>
      </div>
    </Link>
  );
}
