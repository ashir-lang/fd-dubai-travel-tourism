import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/context/LanguageContext";
import { buildPageMeta } from "@/lib/seo";

export const TOP_CARS = ["Mercedes-Benz V-Class", "Mercedes-Benz S-Class", "GMC Yukon / Suburban", "Cadillac Escalade"];
export const OTHER_CARS = ["BMW 7 Series", "Range Rover Sport", "Nissan Patrol", "Lexus Sedan", "Kia Carnival"];

export const Route = createFileRoute("/quote")({
  head: () => buildPageMeta({
    title: "Request a Chauffeur Quote | LIMOVIA Tourism",
    description: "Request a luxury chauffeur, airport transfer or private tour quote from LIMOVIA Tourism.",
    path: "/quote",
  }),
  component: QuotePage,
});

function QuotePage() {
  const { t, lang } = useLanguage();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [passengers, setPassengers] = useState("2");
  const [service, setService] = useState("Airport transfer");
  const [selectedCar, setSelectedCar] = useState(TOP_CARS[0]!);

  useEffect(() => {
    const car = new URLSearchParams(window.location.search).get("car");
    if (car) setSelectedCar(car);
  }, []);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const message = [
      "*New LIMOVIA Tourism Quote Request*",
      `• *Language:* ${lang.toUpperCase()}`,
      `• *Selected Vehicle:* ${selectedCar}`,
      `• *Service:* ${service}`,
      `• *Full Name:* ${fullName || "Not provided"}`,
      `• *Phone / WhatsApp:* ${phone || "Not provided"}`,
      `• *Date & Time:* ${dateTime || "Flexible"}`,
      `• *Pickup:* ${pickup || "Dubai"}`,
      `• *Destination:* ${destination || "TBD"}`,
      `• *Passengers:* ${passengers || "1"}`,
    ].join("\n");

    window.open(`https://wa.me/971545243668?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  };

  const inputClass = "mt-2 w-full rounded-xl border border-[#cfe0e6] bg-[#fafcfc] px-4 py-3 text-sm text-[#182629] outline-none focus:border-[#0e7490]";

  return (
    <main className="min-h-screen bg-[#f4f7f8] px-4 pb-24 pt-36 md:px-8 md:pt-44">
      <div className="mx-auto max-w-4xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Link to="/" className="text-sm font-medium text-[#0e4f5c] hover:underline">← Back to Home</Link>
          <LanguageSwitcher />
        </div>
        <section className="rounded-3xl border border-[#0e4f5c]/15 bg-white p-5 shadow-xl md:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#0e7490]">{t("requestQuote")}</p>
          <h1 className="mt-2 text-3xl font-semibold text-[#13292e] md:text-4xl">{t("title")}</h1>

          <div className="mt-6">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#475d63]">{t("vehicle")}</label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {[...TOP_CARS, ...OTHER_CARS].map((car) => (
                <button key={car} type="button" onClick={() => setSelectedCar(car)} className={`rounded-full px-3 py-2 text-xs font-semibold transition ${selectedCar === car ? "bg-[#0e4f5c] text-white shadow" : "bg-[#eef4f6] text-[#182629] hover:bg-[#dce9ed]"}`}>
                  {TOP_CARS.includes(car) ? "★ " : ""}{car}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={submit} className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#52676d]">{t("fullName")} *<input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Danish Malik" className={inputClass} /></label>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#52676d]">{t("phone")} *<input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+971 50 000 0000" className={inputClass} /></label>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#52676d]">{t("dateTime")} *<input required type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)} className={inputClass} /></label>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#52676d]">{t("pickup")} *<input required value={pickup} onChange={(e) => setPickup(e.target.value)} placeholder="DXB Airport Terminal 3" className={inputClass} /></label>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#52676d]">{t("destination")} *<input required value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Palm Jumeirah / Abu Dhabi" className={inputClass} /></label>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#52676d]">{t("passengers")} *<input required type="number" min={1} max={50} value={passengers} onChange={(e) => setPassengers(e.target.value)} className={inputClass} /></label>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#52676d]">{t("service")}<select value={service} onChange={(e) => setService(e.target.value)} className={inputClass}><option value="Airport transfer">{t("airportTransfer")}</option><option value="Hourly chauffeur">{t("hourlyChauffeur")}</option><option value="Dubai–Abu Dhabi">{t("dubaiAbuDhabi")}</option><option value="Wedding transfer">{t("weddingTransfer")}</option><option value="Private tour">{t("privateTour")}</option></select></label>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#52676d]">{t("vehicle")}<select value={selectedCar} onChange={(e) => setSelectedCar(e.target.value)} className={inputClass}><optgroup label={t("topVehiclesGroup")}>{TOP_CARS.map((car) => <option key={car} value={car}>{car}</option>)}</optgroup><optgroup label={t("otherVehiclesGroup")}>{OTHER_CARS.map((car) => <option key={car} value={car}>{car}</option>)}</optgroup></select></label>
            <div className="md:col-span-2"><button type="submit" className="w-full cursor-pointer rounded-full bg-gradient-to-r from-[#064e63] to-[#0b7a94] px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white shadow-md">{t("submitWhatsapp")}</button></div>
          </form>
        </section>
      </div>
    </main>
  );
}
