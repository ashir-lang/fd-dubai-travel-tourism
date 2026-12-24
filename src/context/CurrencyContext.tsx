import React, { createContext, useContext, useEffect, useState } from "react";

export type CurrencyCode = "AED" | "USD" | "EUR" | "GBP" | "SAR" | "INR" | "RUB";

export interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  name: string;
  flag: string;
  /** Rate relative to 1 AED */
  rate: number;
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: "AED", symbol: "د.إ", name: "UAE Dirham",      flag: "🇦🇪", rate: 1 },
  { code: "USD", symbol: "$",   name: "US Dollar",        flag: "🇺🇸", rate: 0.2723 },
  { code: "EUR", symbol: "€",   name: "Euro",             flag: "🇪🇺", rate: 0.2503 },
  { code: "GBP", symbol: "£",   name: "British Pound",    flag: "🇬🇧", rate: 0.2142 },
  { code: "SAR", symbol: "﷼",   name: "Saudi Riyal",      flag: "🇸🇦", rate: 1.0208 },
  { code: "INR", symbol: "₹",   name: "Indian Rupee",     flag: "🇮🇳", rate: 22.69 },
  { code: "RUB", symbol: "₽",   name: "Russian Rouble",   flag: "🇷🇺", rate: 24.95 },
];

interface CurrencyContextValue {
  currency: CurrencyInfo;
  setCurrency: (code: CurrencyCode) => void;
  /** Convert an AED amount to the selected currency, formatted with symbol */
  fmt: (aed: number) => string;
  /** Convert and return raw number */
  convert: (aed: number) => number;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>("AED");

  useEffect(() => {
    const saved = window.localStorage.getItem("limovia-currency") as CurrencyCode | null;
    if (saved && CURRENCIES.some((c) => c.code === saved)) setCurrencyCode(saved);
  }, []);

  const setCurrency = (code: CurrencyCode) => {
    setCurrencyCode(code);
    window.localStorage.setItem("limovia-currency", code);
  };

  const currency = CURRENCIES.find((c) => c.code === currencyCode)!;

  const convert = (aed: number) => Math.round(aed * currency.rate);

  const fmt = (aed: number) => {
    const val = convert(aed);
    if (currencyCode === "AED") return `AED ${val.toLocaleString()}`;
    if (currencyCode === "INR" || currencyCode === "RUB") return `${currency.symbol}${val.toLocaleString()}`;
    return `${currency.symbol}${val.toLocaleString()}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, fmt, convert }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
};
