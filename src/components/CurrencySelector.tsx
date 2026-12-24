import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { CURRENCIES, useCurrency, type CurrencyCode } from "@/context/CurrencyContext";

export function CurrencySelector() {
  const { currency, setCurrency } = useCurrency();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Select currency"
        className="flex h-9 items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 text-xs font-bold text-[#185b78] shadow-sm transition hover:border-[#185b78]"
      >
        <span className="text-sm leading-none">{currency.flag}</span>
        <span>{currency.code}</span>
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-[200] w-52 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_12px_32px_rgba(0,0,0,.18)]">
          <div className="border-b border-black/8 px-3 py-2">
            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#8a887f]">Currency</p>
          </div>
          {CURRENCIES.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => { setCurrency(c.code as CurrencyCode); setOpen(false); }}
              className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-[#f4f7f8]"
            >
              <span className="text-lg leading-none">{c.flag}</span>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-[#13292e]">{c.code}</div>
                <div className="text-[11px] text-[#68777b]">{c.name}</div>
              </div>
              {currency.code === c.code && (
                <Check className="h-4 w-4 shrink-0 text-[#1f8a5b]" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
