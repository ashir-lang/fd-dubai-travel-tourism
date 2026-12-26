import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Search, X, Car as CarIcon, Ticket, Palmtree } from "lucide-react";
import { cars, tickets, experiences, waTicket, waExperience } from "@/lib/cars";

type Result =
  | { kind: "car"; key: string; title: string; sub: string; image: string; slug: string }
  | {
      kind: "link";
      key: string;
      title: string;
      sub: string;
      image: string;
      href: string;
      icon: "ticket" | "exp";
    };

const all: Result[] = [
  ...cars.map((c) => ({
    kind: "car" as const,
    key: "c" + c.slug,
    title: `${c.brand} ${c.name}`,
    sub: `Car · ${c.category}`,
    image: c.image,
    slug: c.slug,
  })),
  ...tickets.flatMap((g) =>
    g.items.map((t) => ({
      kind: "link" as const,
      key: "t" + t.name,
      title: t.name,
      sub: `Ticket · ${t.location}, ${g.city}`,
      image: t.image,
      href: waTicket(t.name, g.city, t.location),
      icon: "ticket" as const,
    })),
  ),
  ...experiences.map((e) => ({
    kind: "link" as const,
    key: "e" + e.slug,
    title: e.title,
    sub: `Experience · ${e.tags.join(", ")}`,
    image: e.image,
    href: waExperience(e.title),
    icon: "exp" as const,
  })),
];

export function SearchResults({ q, onPick }: { q: string; onPick?: () => void }) {
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    const words = t.split(/\s+/);
    return all
      .filter((r) => words.every((w) => `${r.title} ${r.sub}`.toLowerCase().includes(w)))
      .slice(0, 12);
  }, [q]);
  if (!q.trim()) return null;
  if (!list.length)
    return (
      <p className="p-6 text-sm text-muted-foreground">
        Nothing found for “{q}”. Message us on WhatsApp — we can arrange almost anything.
      </p>
    );
  return (
    <ul className="max-h-[60vh] divide-y overflow-y-auto">
      {list.map((r) => {
        const inner = (
          <>
            <img
              src={r.image}
              alt={`${r.title} preview`}
              loading="lazy"
              className="h-12 w-16 shrink-0 rounded-md object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate font-display text-lg leading-tight">{r.title}</div>
              <div className="truncate text-xs text-muted-foreground">{r.sub}</div>
            </div>
            {r.kind === "car" ? (
              <CarIcon className="h-4 w-4 text-gold" />
            ) : r.icon === "ticket" ? (
              <Ticket className="h-4 w-4 text-gold" />
            ) : (
              <Palmtree className="h-4 w-4 text-gold" />
            )}
          </>
        );
        const cls = "flex items-center gap-4 px-4 py-3 transition-colors hover:bg-secondary";
        return (
          <li key={r.key}>
            {r.kind === "car" ? (
              <Link to="/fleet/$slug" params={{ slug: r.slug }} onClick={onPick} className={cls}>
                {inner}
              </Link>
            ) : (
              <a href={r.href} target="_blank" rel="noreferrer" onClick={onPick} className={cls}>
                {inner}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function SearchBox({ autoFocus, onPick }: { autoFocus?: boolean; onPick?: () => void }) {
  const [q, setQ] = useState("");
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-gold">
      <label className="flex items-center gap-3 px-5 py-4">
        <Search className="h-5 w-5 text-gold" />
        <input
          autoFocus={autoFocus}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search cars, tickets, tours… e.g. GMC, Burj Khalifa, safari"
          className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
          aria-label="Search cars, tickets and experiences"
        />
        {q && (
          <button onClick={() => setQ("")} aria-label="Clear">
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        )}
      </label>
      <div className="border-t empty:border-0">
        <SearchResults
          q={q}
          onPick={() => {
            setQ("");
            onPick?.();
          }}
        />
      </div>
    </div>
  );
}

export function SearchButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Search"
        className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 text-gold transition-colors hover:bg-gold hover:text-primary-foreground"
      >
        <Search className="h-4 w-4" />
      </button>
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] bg-foreground/45 px-4 pt-24 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <div className="animate-fade-in mx-auto max-w-2xl" onClick={(e) => e.stopPropagation()}>
              <SearchBox autoFocus onPick={() => setOpen(false)} />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
