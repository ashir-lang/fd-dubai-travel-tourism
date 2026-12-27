import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Phone,
  MessageCircle,
  Eye,
  Menu,
  X,
  House,
  Globe2,
  Database,
  Sparkles,
  Languages,
  Info,
  CarFront,
  Ticket,
  Mail,
  SearchCheck,
  CreditCard,
} from "lucide-react";
import { PHONE, TEL, wa, SOCIAL } from "@/lib/cars";
import { SearchButton } from "./site-search";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { CurrencySelector } from "./CurrencySelector";
import { LANGUAGES, type LangCode, useLanguage } from "@/context/LanguageContext";
import { CURRENCIES, useCurrency, type CurrencyCode } from "@/context/CurrencyContext";
import { getCarBookingQuote } from "@/lib/booking";
import { waCarWithRates } from "@/lib/cars";
import { createServerInquiry } from "@/lib/booking-store";
import { toast } from "sonner";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const nav = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/fleet", label: "Fleet" },
  { to: "/experiences", label: "Experiences" },
  { to: "/tickets", label: "Tickets" },
  { to: "/track", label: "Track" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 40);
    f();
    window.addEventListener("scroll", f);
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-black/10 bg-[#f7f6f2]/95 py-3 backdrop-blur-xl"
          : "border-b border-black/10 bg-[#f7f6f2]/92 py-3 backdrop-blur-xl md:py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 md:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-2 leading-none text-on-image">
          <img
            src="/limovia-logo-transparent.png"
            alt="Limovia Tourism"
            className="h-14 w-14 shrink-0 object-contain sm:h-[68px] sm:w-[68px]"
          />
          <div className="flex flex-col">
            <span className="font-display text-[1.55rem] leading-[1.05] tracking-[3px] text-[#141413] md:text-2xl">
              LIMOVIA
            </span>
            <span className="mt-0.5 text-[0.68rem] font-bold tracking-[3.4px] text-[#185b78]">
              TOURISM
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.18em] text-[#5c5a54] transition-colors hover:text-[#141413]"
              activeProps={{ className: "!text-[#141413]" }}
            >
              {t(n.to === "/" ? "home" : n.to.slice(1))}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <LanguageSwitcher />
          <CurrencySelector />
          <SearchButton />
          <Link
            to="/book"
            className="flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-gold-gradient px-5 text-xs font-bold uppercase tracking-[0.16em] text-primary-foreground shadow-gold transition hover:opacity-95"
          >
            Book VIP
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <SearchButton />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

const navIcons = {
  "/": House,
  "/about": Info,
  "/fleet": CarFront,
  "/experiences": Globe2,
  "/tickets": Ticket,
  "/track": SearchCheck,
  "/contact": Mail,
} as const;

function MobileMenu() {
  const [open, setOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const { currency, setCurrency } = useCurrency();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="grid h-10 w-10 place-items-center rounded-full border border-[#141413]/15 bg-white text-[#141413] shadow-sm"
        >
          <Menu className="h-5 w-5" />
        </button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="flex w-[86%] max-w-sm flex-col gap-0 overflow-y-auto border-l-0 bg-white p-0 text-[#141413] [&>button.absolute]:hidden"
      >
        <div className="flex items-center justify-between border-b border-black/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <img src="/limovia-logo-transparent.png" alt="" className="h-10 w-10 object-contain" />
            <SheetTitle className="text-xl font-bold text-[#141413]">Menu</SheetTitle>
          </div>
          <SheetClose asChild>
            <button
              type="button"
              aria-label="Close menu"
              className="grid h-10 w-10 place-items-center rounded-xl border border-black/10 bg-[#f7f6f2] text-[#141413]"
            >
              <X className="h-5 w-5" />
            </button>
          </SheetClose>
        </div>
        <SheetDescription className="sr-only">
          Site navigation, language and contact options
        </SheetDescription>

        <div className="px-3 py-4">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#8a887f]">
            Explore
          </div>
          <nav aria-label="Mobile">
            {nav.map((n) => {
              const Icon = navIcons[n.to];
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  activeOptions={{ exact: n.to === "/" }}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-4 rounded-xl px-3 py-3.5 text-[1.02rem] font-medium text-[#141413] transition hover:bg-[#f3f1ea]"
                  activeProps={{ className: "!bg-[#e8f1f4] !font-bold !text-[#185b78]" }}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {t(n.to === "/" ? "home" : n.to.slice(1))}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-black/10 px-3 py-4">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#8a887f]">
            Preferences
          </div>
          <label className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-3 py-3 text-[1.02rem] font-medium">
            <span className="flex min-w-0 items-center gap-4">
              <Globe2 className="h-5 w-5 shrink-0" />
              Language
            </span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as LangCode)}
              className="cursor-pointer rounded-lg border border-black/10 bg-[#f7f6f2] px-3 py-2 text-sm font-bold text-[#185b78] outline-hidden focus:border-[#185b78]"
            >
              {LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.native}
                </option>
              ))}
            </select>
          </label>
          <label className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-3 py-3 text-[1.02rem] font-medium">
            <span className="flex min-w-0 items-center gap-4">
              <CreditCard className="h-5 w-5 shrink-0" />
              Currency
            </span>
            <select
              value={currency.code}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="cursor-pointer rounded-lg border border-black/10 bg-[#f7f6f2] px-3 py-2 text-sm font-bold text-[#185b78] outline-hidden focus:border-[#185b78]"
            >
              {CURRENCIES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.flag} {item.code} — {item.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-auto grid gap-3 border-t border-black/10 p-5">
          <Link
            to="/book"
            onClick={() => setOpen(false)}
            className="rounded-full bg-[#185b78] px-5 py-3.5 text-center text-sm font-bold uppercase tracking-[0.14em] text-white"
          >
            Book a ride
          </Link>
          <div className="grid grid-cols-2 gap-3">
            <a
              href={wa()}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-full border border-black/10 px-4 py-3 text-sm font-semibold text-[#141413]"
            >
              <MessageCircle className="h-4 w-4 text-[#1f8a5b]" /> WhatsApp
            </a>
            <a
              href={TEL}
              className="flex items-center justify-center gap-2 rounded-full border border-black/10 px-4 py-3 text-sm font-semibold text-[#141413]"
            >
              <Phone className="h-4 w-4 text-[#185b78]" /> Call
            </a>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/limovia-logo-transparent.png"
              alt="Limovia Tourism"
              className="h-20 w-20 object-contain"
            />
            <div className="font-display text-3xl tracking-[0.2em] text-gold-gradient">LIMOVIA</div>
          </div>
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">
            Luxury chauffeur service, airport transfers and private tours across Dubai and Abu
            Dhabi.
          </p>
        </div>
        <div className="text-sm">
          <div className="eyebrow mb-4">Services</div>
          <Link to="/airport-transfer-dubai" className="block py-1 hover:text-gold">
            Airport transfer Dubai
          </Link>
          <Link to="/dubai-to-abu-dhabi-chauffeur" className="block py-1 hover:text-gold">
            Dubai to Abu Dhabi
          </Link>
          <Link to="/hourly-chauffeur-dubai" className="block py-1 hover:text-gold">
            Hourly chauffeur Dubai
          </Link>
        </div>
        <div className="text-sm">
          <div className="eyebrow mb-4">Contact</div>
          <a href={TEL} className="block py-1 hover:text-gold">
            {PHONE}
          </a>
          <a href={wa()} target="_blank" rel="noreferrer" className="block py-1 hover:text-gold">
            WhatsApp 24/7
          </a>
          <Link to="/track" className="block py-1 hover:text-gold">
            Track Booking
          </Link>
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
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpForm, setHelpForm] = useState({ name: "", email: "", message: "" });
  const [sendingHelp, setSendingHelp] = useState(false);

  const submitHelp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingHelp(true);
    try {
      await createServerInquiry({
        data: {
          name: helpForm.name,
          email: helpForm.email,
          message: helpForm.message,
          source: "chat_widget",
        },
      });
      setHelpForm({ name: "", email: "", message: "" });
      setHelpOpen(false);
      toast.success("Question received! Our team will reply to your email shortly.");
    } catch {
      toast.error("Please enter a valid name, email, and message.");
    } finally {
      setSendingHelp(false);
    }
  };

  return (
    <>
      {/* Desktop live chat & help */}
      <div className="fixed bottom-6 right-6 z-50 hidden flex-col items-end gap-3 md:flex">
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          className="flex h-11 items-center gap-2 rounded-full border border-[#185b78]/25 bg-white px-4 text-xs font-bold text-[#185b78] shadow-[0_10px_24px_rgba(0,0,0,.14)] transition hover:border-[#185b78]"
        >
          <Mail className="h-4 w-4" /> Ask / Help
        </button>
        <a
          href={TEL}
          aria-label="Call us"
          className="grid h-12 w-12 place-items-center rounded-full border border-white/10 bg-[#1b1d1b] text-[#d7b66a] shadow-[0_12px_30px_rgba(0,0,0,.28)] transition-transform hover:scale-110"
        >
          <Phone className="h-5 w-5" />
        </a>
        <a
          href={wa()}
          target="_blank"
          rel="noreferrer"
          aria-label="Live chat on WhatsApp"
          className="flex h-14 items-center gap-3 rounded-full border border-[#d7b66a]/30 bg-[#1b1d1b] px-5 text-sm font-medium text-white shadow-[0_16px_40px_rgba(0,0,0,.35)] transition-transform hover:scale-[1.03]"
        >
          <span className="relative grid h-9 w-9 place-items-center rounded-full bg-[#d7b66a]">
            <MessageCircle className="h-5 w-5 text-[#1b1d1b]" />
            <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full border-2 border-[#1b1d1b] bg-white" />
          </span>
          Live Chat
        </a>
      </div>

      {helpOpen && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#13292e]/55 px-4 backdrop-blur-sm">
          <form
            onSubmit={submitHelp}
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#b88424]">
                  Customer Help
                </div>
                <h3 className="mt-1 text-xl font-bold text-[#13292e]">Ask a Question</h3>
                <p className="mt-1 text-xs text-[#53666d]">
                  Leave your name and email — we&apos;ll reply directly to your inbox.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Close"
                className="p-1 text-[#7b8d93] hover:text-[#13292e]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <input
                required
                value={helpForm.name}
                onChange={(e) => setHelpForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Your name"
                className="w-full rounded-xl border border-[#cfe0e6] px-4 py-2.5 text-base outline-none focus:border-[#185b78]"
              />
              <input
                required
                type="email"
                value={helpForm.email}
                onChange={(e) => setHelpForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="Your email (e.g. you@gmail.com)"
                className="w-full rounded-xl border border-[#cfe0e6] px-4 py-2.5 text-base outline-none focus:border-[#185b78]"
              />
              <textarea
                required
                rows={3}
                value={helpForm.message}
                onChange={(e) => setHelpForm((p) => ({ ...p, message: e.target.value }))}
                placeholder="How can we help you?"
                className="w-full rounded-xl border border-[#cfe0e6] px-4 py-2.5 text-base outline-none focus:border-[#185b78]"
              />
            </div>
            <button
              type="submit"
              disabled={sendingHelp}
              className="mt-4 w-full rounded-full bg-[#185b78] px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
            >
              {sendingHelp ? "Sending…" : "Send Question"}
            </button>
          </form>
        </div>
      )}

      {/* Mobile Ask / Help button */}
      <button
        type="button"
        onClick={() => setHelpOpen(true)}
        aria-label="Ask a question"
        className="fixed bottom-[86px] right-3 z-40 flex items-center gap-1.5 rounded-full border border-[#185b78]/25 bg-white/95 px-3.5 py-2 text-xs font-bold text-[#185b78] shadow-[0_8px_20px_rgba(0,0,0,.18)] backdrop-blur-md md:hidden"
      >
        <Mail className="h-3.5 w-3.5" /> Ask / Help
      </button>

      {/* Mobile app-style navigation */}
      <nav className="fixed inset-x-3 bottom-3 z-50 grid h-[72px] grid-cols-5 items-center rounded-[22px] border border-[#d9a738]/15 bg-[#08120e]/95 px-2 shadow-[0_10px_26px_rgba(8,18,14,.28)] backdrop-blur-xl md:hidden">
        <Link
          to="/"
          activeOptions={{ exact: true }}
          className="mobile-nav-item"
          activeProps={{ className: "!text-[#d7b66a]" }}
        >
          <House className="h-5 w-5" />
          <span>Home</span>
        </Link>
        <Link
          to="/experiences"
          className="mobile-nav-item"
          activeProps={{ className: "!text-[#d7b66a]" }}
        >
          <Globe2 className="h-5 w-5" />
          <span>Explore</span>
        </Link>
        <a
          href={wa()}
          target="_blank"
          rel="noreferrer"
          className="relative mx-auto -mt-7 grid h-[58px] w-[58px] place-items-center rounded-full border-[5px] border-[#08120e] bg-[#d9a738] text-[#08120e] shadow-[0_8px_24px_rgba(217,167,56,.35)]"
          aria-label="Open live chat"
        >
          <MessageCircle className="h-6 w-6" />
          <span className="absolute -right-1 top-1 h-3 w-3 rounded-full border-2 border-[#1b1d1b] bg-white" />
        </a>
        <Link
          to="/fleet"
          className="mobile-nav-item"
          activeProps={{ className: "!text-[#d7b66a]" }}
        >
          <Database className="h-5 w-5" />
          <span>Fleet</span>
        </Link>
        <Link
          to="/contact"
          className="mobile-nav-item"
          activeProps={{ className: "!text-[#d7b66a]" }}
        >
          <Phone className="h-5 w-5" />
          <span>Contact</span>
        </Link>
      </nav>
    </>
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

function getDisplayVehicleType(category: string) {
  const value = category.toLowerCase();
  if (
    value.includes("van") ||
    value.includes("mpv") ||
    value.includes("coach") ||
    value.includes("group")
  )
    return "Van";
  if (value.includes("suv") || value.includes("patrol")) return "SUV";
  if (value.includes("supercar") || value.includes("sports") || value.includes("convertible"))
    return "Supercar";
  return "Sedan";
}

export function CarCard({ car }: { car: import("@/lib/cars").Car }) {
  const rates = car.rates;
  const price = (amount?: number) => (amount ? `AED ${amount.toLocaleString()}` : "Ask for rate");
  return (
    <article className="group reveal flex h-full min-h-[390px] flex-col overflow-hidden rounded-2xl border border-[#d7e2e8] bg-white p-[6px] shadow-[0_12px_30px_rgba(20,35,45,.08)] transition hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(20,35,45,.13)]">
      <Link to="/fleet/$slug" params={{ slug: car.slug }} className="block">
        <div className="relative h-36 overflow-hidden bg-[#f3f5f5] sm:h-[148px]">
          <img
            src={car.image.trim()}
            alt={`${car.brand} ${car.name} chauffeur car Dubai`}
            loading="lazy"
            width={1600}
            height={1008}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute left-2 top-2 max-w-[calc(100%-1rem)] truncate rounded-full border border-[#dce6eb] bg-white/95 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#28617a] shadow-sm">
            {car.category}
          </span>
        </div>
      </Link>
      <div className="mt-3 grid grid-cols-3 gap-1 px-2 text-center">
        {[
          ["Hourly", rates?.hourly],
          ["Half day", rates?.halfDay],
          ["Full day", rates?.fullDay],
        ].map(([label, amount]) => (
          <div
            key={label as string}
            className="flex min-h-[62px] min-w-0 flex-col items-center justify-center rounded-2xl border border-[#d7e2e8] bg-[#fbfcfd] px-1 py-2"
          >
            <div className="w-full text-[clamp(9px,2.6vw,12px)] font-bold leading-4 tracking-[-0.035em] text-[#27373d]">
              {price(typeof amount === "number" ? amount : undefined)}
            </div>
            <div className="mt-0.5 text-[10px] leading-3 text-[#788990] sm:text-[11px]">
              {label as string}
            </div>
          </div>
        ))}
      </div>
      <div className="px-2 pt-3 text-center">
        <h3 className="min-h-12 text-base font-bold leading-6 tracking-tight text-[#202d32] sm:text-[17px]">
          {car.brand} {car.name}
        </h3>
        <p className="mt-0.5 text-xs text-[#788990]">
          {car.seats} seats · {getDisplayVehicleType(car.category)}
        </p>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-2 px-2 pb-2 pt-4">
        <a
          href={waCarWithRates(car)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-10 whitespace-nowrap items-center justify-center gap-1 rounded-full bg-[#078744] px-1.5 text-[11px] font-bold text-white transition hover:bg-[#066f38] sm:text-xs"
        >
          <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
        </a>
        <Link
          to="/fleet/$slug"
          params={{ slug: car.slug }}
          className="inline-flex min-h-10 whitespace-nowrap items-center justify-center gap-1 rounded-full bg-[#f0f2f5] px-1.5 text-[11px] font-bold text-[#2467a8] transition hover:bg-[#e5eaf0] sm:text-xs"
        >
          <Eye className="h-3.5 w-3.5" /> View More
        </Link>
      </div>
    </article>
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
