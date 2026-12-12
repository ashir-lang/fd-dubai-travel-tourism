import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CalendarDays,
  Check,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Minus,
  Navigation,
  Plane,
  Plus,
  SearchCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { cars, type Car } from "@/lib/cars";
import {
  FEATURED_CAR_SLUGS,
  MAX_LUGGAGE,
  MAX_PASSENGERS,
  SERVICES,
  bookingWhatsAppUrl,
  buildBookingMessage,
  tripSchema,
  type Trip,
} from "@/lib/booking";
import { trackWhatsApp } from "@/lib/analytics";
import { useLanguage } from "@/context/LanguageContext";
import { buildPageMeta } from "@/lib/seo";
import { createServerBooking } from "@/lib/booking-store";

export const Route = createFileRoute("/book")({
  validateSearch: (search: Record<string, unknown>): { car?: string } => {
    const car = search["car"];
    return typeof car === "string" && car ? { car } : {};
  },
  head: () =>
    buildPageMeta({
      title: "Book a Chauffeur in Dubai & Abu Dhabi",
      description:
        "Tell us your pickup, drop-off, passengers and luggage, choose your car and send your LIMOVIA Tourism booking on WhatsApp.",
      path: "/book",
    }),
  component: BookPage,
});

type FieldErrors = Partial<Record<keyof Trip, string>>;

const featured = FEATURED_CAR_SLUGS.map((slug) => cars.find((c) => c.slug === slug)).filter(
  (c): c is Car => Boolean(c),
);
const otherCars = cars.filter((c) => !featured.includes(c));

const inputClass =
  "w-full rounded-xl border border-[#cfe0e6] bg-white py-3 pl-11 pr-4 text-[15px] text-[#13292e] outline-hidden transition placeholder:text-[#9aabb0] focus:border-[#185b78] focus:ring-3 focus:ring-[#185b78]/15";

function BookPage() {
  const search = Route.useSearch();
  const { lang } = useLanguage();
  const preselected = cars.find((c) => c.slug === search.car);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [carSlug, setCarSlug] = useState<string | undefined>(preselected?.slug);
  const [showAll, setShowAll] = useState(Boolean(preselected && !featured.includes(preselected)));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [today, setToday] = useState("");
  const [successBooking, setSuccessBooking] = useState<{ id: string; trackingCode: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [form, setForm] = useState({
    service: SERVICES[0] as string,
    pickup: "",
    dropoff: "",
    date: "",
    time: "",
    passengers: 2,
    luggage: 2,
    flight: "",
    fullName: "",
    email: "",
    phone: "",
    notes: "",
  });

  useEffect(() => {
    const d = new Date();
    setToday(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
  }, []);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const { [key]: _removed, ...rest } = e;
      return rest;
    });
  };

  const selectedCar = useMemo(() => cars.find((c) => c.slug === carSlug), [carSlug]);
  const visibleCars = showAll ? [...featured, ...otherCars] : featured;

  const validate = (): Trip | null => {
    const result = tripSchema.safeParse(form);
    if (result.success) {
      setErrors({});
      return result.data;
    }
    const next: FieldErrors = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0] as keyof Trip | undefined;
      if (key && !next[key]) next[key] = issue.message;
    }
    setErrors(next);
    return null;
  };

  const goNext = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) {
      toast.error("Please complete the highlighted fields.");
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const send = () => {
    const trip = validate();
    if (!trip) {
      setStep(1);
      return;
    }
    if (!selectedCar) {
      toast.error("Please choose a car to continue.");
      return;
    }

    const payload = {
      car: `${selectedCar.brand} ${selectedCar.name}`,
      carSlug: selectedCar.slug,
      category: selectedCar.category,
      service: trip.service,
      pickup: trip.pickup,
      dropoff: trip.dropoff,
      date: trip.date,
      time: trip.time,
      passengers: trip.passengers,
      luggage: trip.luggage,
      flight: trip.flight,
      fullName: trip.fullName,
      email: trip.email,
      phone: trip.phone,
      notes: trip.notes,
      language: lang.toUpperCase(),
      source: "whatsapp" as const,
    };

    void createServerBooking({ data: payload })
      .then((res) => {
        try {
          const saved = JSON.parse(localStorage.getItem("limovia-my-bookings") || "[]") as Array<{ id: string; trackingCode: string }>;
          localStorage.setItem(
            "limovia-my-bookings",
            JSON.stringify([{ id: res.id, trackingCode: res.trackingCode, createdAt: res.createdAt }, ...saved].slice(0, 20)),
          );
        } catch {
          // Ignore storage quota errors
        }
      })
      .catch(() => undefined);

    const url = bookingWhatsAppUrl(buildBookingMessage(trip, selectedCar, lang.toUpperCase()));
    trackWhatsApp("booking_form");
    window.open(url, "_blank", "noopener,noreferrer");
    toast.success("Booking saved to queue and WhatsApp opened.");
  };

  const submitWebsiteBooking = async () => {
    const trip = validate();
    if (!trip) {
      setStep(1);
      return;
    }
    if (!selectedCar) {
      toast.error("Please choose a car to continue.");
      return;
    }

    setIsSubmitting(true);
    setSubmissionError(null);

    try {
      const created = await createServerBooking({
        data: {
          car: `${selectedCar.brand} ${selectedCar.name}`,
          carSlug: selectedCar.slug,
          category: selectedCar.category,
          service: trip.service,
          pickup: trip.pickup,
          dropoff: trip.dropoff,
          date: trip.date,
          time: trip.time,
          passengers: trip.passengers,
          luggage: trip.luggage,
          flight: trip.flight,
          fullName: trip.fullName,
          email: trip.email,
          phone: trip.phone,
          notes: trip.notes,
          language: lang.toUpperCase(),
          source: "website",
        },
      });

      try {
        const saved = JSON.parse(localStorage.getItem("limovia-my-bookings") || "[]") as Array<{
          id: string;
          trackingCode: string;
          createdAt: string;
        }>;
        localStorage.setItem(
          "limovia-my-bookings",
          JSON.stringify(
            [{ id: created.id, trackingCode: created.trackingCode, createdAt: created.createdAt }, ...saved].slice(0, 20),
          ),
        );
      } catch {
        // Ignore storage quota errors
      }

      setSuccessBooking({ id: created.id, trackingCode: created.trackingCode });
    } catch {
      setSubmissionError("We couldn’t save your booking. Please check your connection and try again, or use WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const tooManySeats = selectedCar ? form.passengers > selectedCar.seats : false;

  const resetBookingForm = () => {
    setForm({
      service: SERVICES[0] as string,
      pickup: "",
      dropoff: "",
      date: "",
      time: "",
      passengers: 2,
      luggage: 2,
      flight: "",
      fullName: "",
      email: "",
      phone: "",
      notes: "",
    });
    setCarSlug(preselected?.slug);
    setErrors({});
    setStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#f4f7f8] px-4 pb-32 pt-32 md:px-8 md:pt-40">
      <div className="mx-auto max-w-5xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-[#185b78] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>

        <div className="mt-5">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#b88424]">Book your chauffeur</p>
          <h1 className="mt-2 text-3xl text-[#13292e] md:text-[2.6rem]">
            {step === 1 ? "Tell us about your trip" : step === 2 ? "Choose your car" : "Review your booking"}
          </h1>
        </div>

        <ol className="mt-6 grid grid-cols-3 gap-2 sm:gap-3" aria-label="Booking steps">
          {(["Trip details", "Choose your car", "Review booking"] as const).map((label, i) => {
            const n = i + 1;
            const active = step === n;
            const done = step > n;
            return (
              <li
                key={label}
                aria-current={active ? "step" : undefined}
                className={`flex min-w-0 items-center gap-3 rounded-2xl border px-3 py-3 sm:px-4 ${
                  active ? "border-[#185b78] bg-white shadow-[0_8px_24px_rgba(24,91,120,.12)]" : "border-[#185b78]/15 bg-white/60"
                }`}
              >
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                    done ? "bg-[#1f8a5b] text-white" : active ? "bg-[#185b78] text-white" : "bg-[#e3ecef] text-[#53666d]"
                  }`}
                >
                  {done ? <Check className="h-4 w-4" /> : n}
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#7b8d93]">Step {n}</span>
                  <span className="block truncate text-sm font-semibold text-[#13292e]">{label}</span>
                </span>
              </li>
            );
          })}
        </ol>

        {step === 1 ? (
          <form onSubmit={goNext} noValidate className="mt-4 rounded-2xl border border-[#185b78]/15 bg-white p-4 shadow-[0_18px_50px_rgba(19,41,46,.08)] sm:mt-6 sm:rounded-3xl sm:p-5 md:p-9">
            {selectedCar ? (
              <div className="mb-6 flex items-center gap-4 rounded-2xl border border-[#185b78]/15 bg-[#edf4f5] p-3">
                <img src={selectedCar.image} alt={`${selectedCar.brand} ${selectedCar.name}`} className="h-16 w-24 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#185b78]">You selected</div>
                  <div className="truncate font-semibold text-[#13292e]">
                    {selectedCar.brand} {selectedCar.name}
                  </div>
                  <div className="text-xs text-[#53666d]">{selectedCar.category} · {selectedCar.seats} seats</div>
                </div>
              </div>
            ) : preselected ? (
              <div className="mb-6 flex items-center gap-4 rounded-2xl border border-[#185b78]/15 bg-[#edf4f5] p-3">
                <img src={preselected.image} alt={`${preselected.brand} ${preselected.name}`} className="h-16 w-24 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#185b78]">You selected</div>
                  <div className="truncate font-semibold text-[#13292e]">{preselected.brand} {preselected.name}</div>
                </div>
              </div>
            ) : null}

            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-[0.18em] text-[#53666d]">Service</legend>
              <input type="hidden" name="service" value={form.service} />
              <div className="mt-3 flex flex-wrap gap-2">
                {SERVICES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={form.service === s}
                    onClick={() => set("service", s)}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                      form.service === s
                        ? "border-[#185b78] bg-[#185b78] text-white"
                        : "border-[#cfe0e6] bg-white text-[#13292e] hover:border-[#185b78]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-7 grid gap-5 md:grid-cols-2">
              <Field label="Pickup location" error={errors.pickup} icon={<MapPin className="h-4 w-4" />}>
                <input
                  name="pickup"
                  required
                  value={form.pickup}
                  onChange={(e) => set("pickup", e.target.value)}
                  placeholder="DXB Airport Terminal 3"
                  maxLength={160}
                  autoComplete="off"
                  className={inputClass}
                />
              </Field>
              <Field label="Drop-off location" error={errors.dropoff} icon={<Navigation className="h-4 w-4" />}>
                <input
                  name="dropoff"
                  required
                  value={form.dropoff}
                  onChange={(e) => set("dropoff", e.target.value)}
                  placeholder="Palm Jumeirah / Abu Dhabi"
                  maxLength={160}
                  autoComplete="off"
                  className={inputClass}
                />
              </Field>
              <Field label="Date" error={errors.date} icon={<CalendarDays className="h-4 w-4" />}>
                <input name="date" type="date" required min={today || undefined} value={form.date} onChange={(e) => set("date", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Pickup time" error={errors.time} icon={<Clock className="h-4 w-4" />}>
                <input name="time" type="time" required value={form.time} onChange={(e) => set("time", e.target.value)} className={inputClass} />
              </Field>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Counter
                label="Passengers"
                icon={<Users className="h-4 w-4" />}
                value={form.passengers}
                min={1}
                max={MAX_PASSENGERS}
                onChange={(v) => set("passengers", v)}
              />
              <Counter
                label="Luggage"
                hint="Suitcases and large bags"
                icon={<Briefcase className="h-4 w-4" />}
                value={form.luggage}
                min={0}
                max={MAX_LUGGAGE}
                onChange={(v) => set("luggage", v)}
              />
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <Field label="Full name" error={errors.fullName}>
                <input
                  name="name"
                  required
                  value={form.fullName}
                  onChange={(e) => set("fullName", e.target.value)}
                  placeholder="Your name"
                  maxLength={80}
                  autoComplete="name"
                  className={`${inputClass} !pl-4`}
                />
              </Field>
              <Field label="Email" error={errors.email}>
                <input
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  placeholder="you@example.com"
                  maxLength={120}
                  autoComplete="email"
                  className={`${inputClass} !pl-4`}
                />
              </Field>
              <Field label="Phone / WhatsApp" error={errors.phone}>
                <input
                  name="phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="+971 50 000 0000"
                  maxLength={20}
                  autoComplete="tel"
                  className={`${inputClass} !pl-4`}
                />
              </Field>
              <Field label="Flight number" optional error={errors.flight} icon={<Plane className="h-4 w-4" />}>
                <input
                  name="flight"
                  value={form.flight}
                  onChange={(e) => set("flight", e.target.value)}
                  placeholder="EK203"
                  maxLength={20}
                  autoComplete="off"
                  className={inputClass}
                />
              </Field>
              <Field label="Special requests" optional error={errors.notes}>
                <input
                  name="notes"
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  placeholder="Child seat, extra stop, meet & greet"
                  maxLength={400}
                  autoComplete="off"
                  className={`${inputClass} !pl-4`}
                />
              </Field>
            </div>

            <button
              type="submit"
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-[#185b78] px-6 py-4 text-sm font-bold uppercase tracking-[0.16em] text-white shadow-[0_12px_28px_rgba(24,91,120,.28)] transition hover:bg-[#2a91ad]"
            >
              Next: choose your car <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : step === 2 ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              <div role="radiogroup" aria-label="Choose your car" className="grid gap-4 sm:grid-cols-2">
                {visibleCars.map((car) => {
                  const selected = car.slug === carSlug;
                  return (
                    <button
                      key={car.slug}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setCarSlug(car.slug);
                        setStep(3);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className={`group relative overflow-hidden rounded-2xl border bg-white text-left transition ${
                        selected
                          ? "border-[#185b78] shadow-[0_14px_32px_rgba(24,91,120,.22)] ring-3 ring-[#185b78]/20"
                          : "border-[#185b78]/15 shadow-[0_6px_18px_rgba(19,41,46,.06)] hover:border-[#185b78]/50"
                      }`}
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#edf4f5]">
                        <img
                          src={car.image}
                          alt={`${car.brand} ${car.name}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#185b78]">
                          {car.category}
                        </span>
                        {selected && (
                          <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-[#185b78] text-white">
                            <Check className="h-4 w-4" />
                          </span>
                        )}
                      </div>
                      <div className="p-4">
                        <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b88424]">{car.brand}</div>
                        <div className="mt-1 text-xl font-semibold text-[#13292e]">{car.name}</div>
                        <p className="mt-1 text-sm text-[#53666d]">{car.tagline}</p>
                        <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-[#13292e]">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef4f6] px-3 py-1.5">
                            <Users className="h-3.5 w-3.5" /> {car.seats} seats
                          </span>
                          <span className="rounded-full bg-[#eef4f6] px-3 py-1.5">{car.engine}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              {!showAll && (
                <button
                  type="button"
                  onClick={() => setShowAll(true)}
                  className="mt-5 w-full rounded-full border border-[#185b78]/30 bg-white px-5 py-3 text-sm font-semibold text-[#185b78] transition hover:border-[#185b78]"
                >
                  Show all {cars.length} vehicles
                </button>
              )}
            </div>

            <aside className="h-fit rounded-3xl border border-[#185b78]/15 bg-white p-5 shadow-[0_18px_50px_rgba(19,41,46,.08)] lg:sticky lg:top-32">
              <h2 className="text-lg font-semibold text-[#13292e]">Your booking</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <Row label="Service" value={form.service} />
                <Row label="Pickup" value={form.pickup} />
                <Row label="Drop-off" value={form.dropoff} />
                <Row label="When" value={`${form.date} · ${form.time}`} />
                <Row label="Passengers" value={String(form.passengers)} />
                <Row label="Luggage" value={String(form.luggage)} />
                <Row label="Car" value={selectedCar ? `${selectedCar.brand} ${selectedCar.name}` : "Not chosen yet"} />
              </dl>
              {tooManySeats && selectedCar && (
                <p role="status" className="mt-4 rounded-xl border border-[#b88424]/40 bg-[#fbf4e4] px-3 py-2 text-xs text-[#7a5a14]">
                  This car seats {selectedCar.seats}. For {form.passengers} passengers, choose a larger car or we'll arrange an extra vehicle.
                </p>
              )}
              <button
                type="button"
                onClick={send}
                disabled={!selectedCar}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#1f8a5b] px-5 py-4 text-sm font-bold text-white shadow-[0_12px_28px_rgba(31,138,91,.28)] transition hover:bg-[#25a06a] disabled:cursor-not-allowed disabled:bg-[#b9c7cb] disabled:shadow-none"
              >
                <MessageCircle className="h-4 w-4" /> Send booking on WhatsApp
              </button>
              <button
                type="button"
                onClick={submitWebsiteBooking}
                disabled={!selectedCar || isSubmitting}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#185b78] px-5 py-4 text-sm font-bold text-white shadow-[0_12px_28px_rgba(24,91,120,.22)] transition hover:bg-[#2a91ad] disabled:cursor-not-allowed disabled:bg-[#b9c7cb] disabled:shadow-none"
              >
                {isSubmitting ? "Saving booking…" : "Book through website"}
              </button>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#cfe0e6] px-5 py-3 text-sm font-semibold text-[#13292e] transition hover:border-[#185b78]"
              >
                <ArrowLeft className="h-4 w-4" /> Choose another car
              </button>
              <p className="mt-4 text-center text-xs text-[#7b8d93]">We reply on WhatsApp to confirm availability.</p>
            </aside>

            {selectedCar && (
              <div className="fixed inset-x-3 bottom-[92px] z-40 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl border border-[#185b78]/20 bg-white/95 p-2.5 pl-3 shadow-[0_12px_30px_rgba(19,41,46,.22)] backdrop-blur-md md:bottom-4 lg:hidden">
                <div className="min-w-0">
                  <div className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#7b8d93]">Selected car</div>
                  <div className="truncate text-xs font-semibold text-[#13292e]">
                    {selectedCar.brand} {selectedCar.name}
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={submitWebsiteBooking}
                    className="rounded-full bg-[#185b78] px-3 py-3 text-xs font-bold text-white"
                  >
                    Website
                  </button>
                  <button
                    type="button"
                    onClick={send}
                    className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#1f8a5b] px-3 py-3 text-xs font-bold text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-[#185b78]/15 bg-white p-4 shadow-[0_18px_50px_rgba(19,41,46,.08)] sm:mt-6 sm:rounded-3xl sm:p-5 md:p-9">
            <h2 className="text-xl font-semibold text-[#13292e]">Review your booking</h2>
            {selectedCar && (
              <div className="mt-5 flex items-center gap-4 rounded-2xl border border-[#185b78]/15 bg-[#edf4f5] p-3">
                <img src={selectedCar.image} alt={`${selectedCar.brand} ${selectedCar.name}`} className="h-16 w-24 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#185b78]">Selected vehicle</div>
                  <div className="truncate font-bold text-[#13292e]">{selectedCar.brand} {selectedCar.name}</div>
                  <div className="text-xs text-[#53666d]">{selectedCar.category} · {selectedCar.seats} seats</div>
                </div>
              </div>
            )}
            <div className="mt-6 grid gap-4">
              <Row label="Service" value={form.service} />
              <Row label="Pickup" value={form.pickup} />
              <Row label="Drop-off" value={form.dropoff} />
              <Row label="Date" value={form.date} />
              <Row label="Time" value={form.time} />
              <Row label="Passengers" value={String(form.passengers)} />
              <Row label="Luggage" value={String(form.luggage)} />
              <Row label="Name" value={form.fullName} />
              <Row label="Email" value={form.email} />
              <Row label="Phone / WhatsApp" value={form.phone} />
              {form.flight && <Row label="Flight" value={form.flight} />}
              {form.notes && <Row label="Notes" value={form.notes} />}
            </div>
            {tooManySeats && selectedCar && (
              <p role="status" className="mt-4 rounded-xl border border-[#b88424]/40 bg-[#fbf4e4] px-3 py-2 text-xs text-[#7a5a14]">
                This car seats {selectedCar.seats}. For {form.passengers} passengers, choose a larger car or we'll arrange an extra vehicle.
              </p>
            )}
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={submitWebsiteBooking}
                disabled={!selectedCar || isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#185b78] px-5 py-4 text-sm font-bold text-white shadow-[0_12px_28px_rgba(24,91,120,.22)] transition hover:bg-[#2a91ad] disabled:cursor-not-allowed disabled:bg-[#b9c7cb] disabled:shadow-none"
              >
                {isSubmitting ? "Saving booking…" : "Book through website"}
              </button>
              <button
                type="button"
                onClick={send}
                disabled={!selectedCar || isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1f8a5b] px-5 py-4 text-sm font-bold text-white shadow-[0_12px_28px_rgba(31,138,91,.28)] transition hover:bg-[#25a06a] disabled:cursor-not-allowed disabled:bg-[#b9c7cb] disabled:shadow-none"
              >
                <MessageCircle className="h-4 w-4" /> Send booking on WhatsApp
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[#cfe0e6] px-5 py-3 text-sm font-semibold text-[#13292e] transition hover:border-[#185b78]"
              >
                <ArrowLeft className="h-4 w-4" /> Change vehicle
              </button>
            </div>
          </div>
        )}

        {submissionError && (
          <div role="alert" className="fixed bottom-4 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-2xl border border-[#c0392b]/25 bg-white px-4 py-3 text-sm font-medium text-[#8f2d24] shadow-[0_12px_32px_rgba(19,41,46,.18)]">
            {submissionError}
          </div>
        )}

        {successBooking && (
          <div className="fixed inset-0 z-[100] grid place-items-center bg-[#13292e]/55 px-5 backdrop-blur-sm">
            <div role="dialog" aria-modal="true" aria-labelledby="booking-success-title" className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#dff3e7] text-[#1f8a5b]">
                <Check className="h-8 w-8" />
              </div>
              <h2 id="booking-success-title" className="mt-5 text-2xl font-bold text-[#13292e]">Booking received</h2>
              <p className="mt-2 text-sm leading-6 text-[#68777b]">
                Your booking is securely saved and awaiting admin approval. Keep these details to track your ride anytime:
              </p>

              <div className="mt-5 space-y-2.5 rounded-2xl border border-[#185b78]/15 bg-[#f4f7f8] p-4 text-left">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7b8d93]">Booking ID</div>
                    <div className="font-mono text-base font-bold text-[#13292e]">{successBooking.id}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(successBooking.id);
                      toast.success("Booking ID copied");
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#185b78]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#185b78]"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </button>
                </div>
                <div className="border-t border-[#185b78]/10 pt-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7b8d93]">Security Tracking PIN</div>
                    <div className="font-mono text-base font-bold text-[#b88424]">{successBooking.trackingCode}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(successBooking.trackingCode);
                      toast.success("Tracking PIN copied");
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#185b78]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#185b78]"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </button>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <Link
                  to="/track"
                  search={{ id: successBooking.id, code: successBooking.trackingCode }}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#185b78] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#2a91ad]"
                >
                  <SearchCheck className="h-4 w-4" /> Track booking live
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setSuccessBooking(null);
                    resetBookingForm();
                  }}
                  className="w-full rounded-full border border-[#cfe0e6] px-5 py-3 text-sm font-semibold text-[#13292e]"
                >
                  Make a new booking
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  optional,
  icon,
  children,
}: {
  label: string;
  error?: string | undefined;
  optional?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#53666d]">
        {label}
        {optional ? <span className="ml-1 font-medium normal-case tracking-normal text-[#9aabb0]">(optional)</span> : <span className="text-[#c0392b]"> *</span>}
      </span>
      <span className={`relative mt-2 block ${error ? "[&_input]:border-[#c0392b]" : ""}`}>
        {icon && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#185b78]">{icon}</span>}
        {children}
      </span>
      {error && (
        <span role="alert" className="mt-1.5 block text-xs font-medium text-[#c0392b]">
          {error}
        </span>
      )}
    </label>
  );
}

function Counter({
  label,
  hint,
  icon,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  hint?: string;
  icon: React.ReactNode;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-[#cfe0e6] bg-white px-4 py-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#53666d]">
          <span className="text-[#185b78]">{icon}</span> {label}
        </div>
        {hint && <div className="mt-0.5 truncate text-xs text-[#9aabb0]">{hint}</div>}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          aria-label={`Fewer ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="grid h-10 w-10 place-items-center rounded-full border border-[#cfe0e6] text-[#13292e] transition hover:border-[#185b78] disabled:opacity-40"
        >
          <Minus className="h-4 w-4" />
        </button>
        <output aria-label={label} className="w-7 text-center text-lg font-semibold text-[#13292e]">
          {value}
        </output>
        <button
          type="button"
          aria-label={`More ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="grid h-10 w-10 place-items-center rounded-full border border-[#cfe0e6] text-[#13292e] transition hover:border-[#185b78] disabled:opacity-40"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-3">
      <dt className="text-[#7b8d93]">{label}</dt>
      <dd className="break-words font-medium text-[#13292e]">{value}</dd>
    </div>
  );
}
