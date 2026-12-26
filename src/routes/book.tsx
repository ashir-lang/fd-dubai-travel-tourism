import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CalendarDays,
  Check,
  ChevronUp,
  Clock,
  Copy,
  Droplets,
  MapPin,
  MessageCircle,
  Minus,
  Music2,
  Navigation,
  Plane,
  Plus,
  SearchCheck,
  ShieldCheck,
  Usb,
  UserCheck,
  Users,
  Wifi,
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
  getCarBookingQuote,
  tripSchema,
  type Trip,
} from "@/lib/booking";
import { trackWhatsApp } from "@/lib/analytics";
import { useLanguage } from "@/context/LanguageContext";
import { useCurrency } from "@/context/CurrencyContext";
import { CurrencySelector } from "@/components/CurrencySelector";
import { buildPageMeta } from "@/lib/seo";
import { createServerBooking } from "@/lib/booking-store";
import { LocationPicker } from "@/components/LocationPicker";
import { LiveRouteMap } from "@/components/LiveRouteMap";
import {
  calculateCarDistancePrice,
  fetchDrivingRoute,
  type PlaceSuggestion,
  type RouteInfo,
} from "@/lib/location-pricing";

export const Route = createFileRoute("/book")({
  validateSearch: (search: Record<string, unknown>): { car?: string } => {
    const car = search["car"];
    return typeof car === "string" && car ? { car } : {};
  },
  head: () =>
    buildPageMeta({
      title: "Book a Chauffeur in Dubai & Abu Dhabi",
      description:
        "Tell us your pickup, drop-off, passengers and luggage, choose your car and confirm your LIMOVIA Tourism booking.",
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
  "w-full min-h-[50px] rounded-xl border border-[#dbe5e9] bg-white py-3 pl-11 pr-4 text-base text-[#13292e] outline-hidden transition placeholder:text-[#9aabb0] hover:border-[#b7cbd3] focus:border-[#185b78] focus:ring-4 focus:ring-[#185b78]/10";

const PERK_ICONS: Record<string, React.ReactNode> = {
  "Meet & Greet": <UserCheck className="h-3.5 w-3.5 text-[#1f8a5b]" />,
  WiFi: <Wifi className="h-3.5 w-3.5 text-[#185b78]" />,
  "Bottled water": <Droplets className="h-3.5 w-3.5 text-[#185b78]" />,
  "Premium audio": <Music2 className="h-3.5 w-3.5 text-[#185b78]" />,
  "USB chargers": <Usb className="h-3.5 w-3.5 text-[#185b78]" />,
};

function BookPage() {
  const search = Route.useSearch();
  const { lang } = useLanguage();
  const { fmt, currency } = useCurrency();
  const preselected = cars.find((c) => c.slug === search.car);

  // Always start on Step 1 so user enters trip details; skip Step 2 if car is preselected
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [hourlyDuration, setHourlyDuration] = useState<string>("2"); // "2".."12", "half-day", "full-day"
  const [carSlug, setCarSlug] = useState<string | undefined>(
    preselected?.slug ?? featured[0]?.slug,
  );
  const [showAll, setShowAll] = useState(Boolean(preselected && !featured.includes(preselected)));
  const [vehicleFilter, setVehicleFilter] = useState<"All" | "SUV" | "Van" | "Sedan">("All");
  const [expandedIncluded, setExpandedIncluded] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [today, setToday] = useState("");
  const [currentTime, setCurrentTime] = useState("");
  const [pickupPlace, setPickupPlace] = useState<PlaceSuggestion | null>(null);
  const [dropoffPlace, setDropoffPlace] = useState<PlaceSuggestion | null>(null);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [successBooking, setSuccessBooking] = useState<{ id: string; trackingCode: string } | null>(
    null,
  );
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
    const updateClock = () => {
      const d = new Date();
      setToday(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
      );
      setCurrentTime(
        `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [step]);

  useEffect(() => {
    if (!pickupPlace || !dropoffPlace) {
      setRouteInfo(null);
      return;
    }
    let cancelled = false;
    setRouteLoading(true);
    void fetchDrivingRoute(pickupPlace, dropoffPlace).then((info) => {
      if (!cancelled) {
        setRouteInfo(info);
        setRouteLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [pickupPlace, dropoffPlace]);

  const selectedCar = useMemo(() => cars.find((c) => c.slug === carSlug), [carSlug]);
  const isHourly = form.service === "Hourly chauffeur";
  const getHourlyRate = (car: Car): number | null => {
    if (!car.rates) return null;
    if (hourlyDuration === "full-day") return car.rates.fullDay ?? null;
    if (hourlyDuration === "half-day") return car.rates.halfDay ?? null;
    const hrs = Number(hourlyDuration);
    return Number.isFinite(hrs) && hrs >= 2 && car.rates.hourly ? car.rates.hourly * hrs : null;
  };

  const visibleCars = useMemo(() => {
    const base = showAll ? [...featured, ...otherCars] : featured;
    const filtered =
      vehicleFilter === "All"
        ? base
        : base.filter((c) => {
            const cat = c.category.toLowerCase();
            if (vehicleFilter === "SUV") return cat.includes("suv");
            if (vehicleFilter === "Van")
              return cat.includes("van") || cat.includes("mpv") || cat.includes("coach");
            return (
              !cat.includes("suv") &&
              !cat.includes("van") &&
              !cat.includes("mpv") &&
              !cat.includes("coach")
            );
          });

    const TOP_ORDER =
      isHourly && (hourlyDuration === "full-day" || hourlyDuration === "half-day")
        ? [
            "mercedes-v-class",
            "mercedes-sprinter",
            "mercedes-s-class",
            "cadillac-escalade",
            "gmc-yukon-xl",
            "bmw-7-series",
          ]
        : [
            "mercedes-v-class",
            "mercedes-s-class",
            "cadillac-escalade",
            "gmc-yukon-xl",
            "bmw-7-series",
          ];

    return [...filtered].sort((a, b) => {
      const topA = TOP_ORDER.indexOf(a.slug);
      const topB = TOP_ORDER.indexOf(b.slug);
      if (topA !== -1 || topB !== -1) {
        if (topA !== -1 && topB !== -1) return topA - topB;
        return topA !== -1 ? -1 : 1;
      }
      const rateA = isHourly ? getHourlyRate(a) : a.rates?.hourly ?? a.rates?.halfDay ?? a.rates?.fullDay ?? null;
      const rateB = isHourly ? getHourlyRate(b) : b.rates?.hourly ?? b.rates?.halfDay ?? b.rates?.fullDay ?? null;
      if (rateA !== null && rateB !== null) return rateA - rateB;
      if (rateA !== null) return -1;
      if (rateB !== null) return 1;
      return 0;
    });
  }, [showAll, vehicleFilter, isHourly, hourlyDuration]);
  const selectedQuote = useMemo(
    () => (selectedCar ? getCarBookingQuote(selectedCar, form.service) : null),
    [selectedCar, form.service],
  );
  const selectedDistancePrice = useMemo(
    () =>
      selectedCar && routeInfo
        ? calculateCarDistancePrice(selectedCar, routeInfo.distanceKm, form.service)
        : null,
    [selectedCar, routeInfo, form.service],
  );

  // Allow pressing Enter in Step 2 to advance to Review when a car is selected
  useEffect(() => {
    if (step !== 2 || !selectedCar) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Enter") return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "BUTTON" || tag === "A" || tag === "INPUT" || tag === "TEXTAREA") return;
      event.preventDefault();
      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step, selectedCar]);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const { [key]: _removed, ...rest } = e;
      return rest;
    });
  };

  const hourlyPriceAed = useMemo(() => {
    if (!selectedCar?.rates || !isHourly) return null;
    if (hourlyDuration === "full-day") return selectedCar.rates.fullDay ?? null;
    if (hourlyDuration === "half-day") return selectedCar.rates.halfDay ?? null;
    const hrs = Number(hourlyDuration);
    if (Number.isFinite(hrs) && hrs >= 2 && selectedCar.rates.hourly) {
      return selectedCar.rates.hourly * hrs;
    }
    return null;
  }, [selectedCar, isHourly, hourlyDuration]);
  const hourlyDurationLabel =
    hourlyDuration === "full-day"
      ? "Full Day"
      : hourlyDuration === "half-day"
        ? "Half Day"
        : `${hourlyDuration} hours`;

  const validate = (): Trip | null => {
    const candidate =
      isHourly && !form.dropoff.trim()
        ? { ...form, dropoff: `As directed (${hourlyDurationLabel})` }
        : form;
    const result = tripSchema.safeParse(candidate);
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
    const parsed = validate();
    if (!parsed) {
      toast.error("Please complete the highlighted fields.");
      return;
    }
    if (today && parsed.date === today) {
      const now = new Date();
      const nowHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      if (parsed.time < nowHHMM) {
        setErrors((prev) => ({ ...prev, time: "Choose the current or a future time for today" }));
        toast.error("Pickup time cannot be in the past for today.");
        return;
      }
    }
    if (preselected) {
      setStep(3);
    } else {
      setStep(2);
    }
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
          const saved = JSON.parse(localStorage.getItem("limovia-my-bookings") || "[]") as Array<{
            id: string;
            trackingCode: string;
          }>;
          localStorage.setItem(
            "limovia-my-bookings",
            JSON.stringify(
              [
                { id: res.id, trackingCode: res.trackingCode, createdAt: res.createdAt },
                ...saved,
              ].slice(0, 20),
            ),
          );
        } catch {
          // Ignore storage quota errors
        }
      })
      .catch(() => undefined);

    const url = bookingWhatsAppUrl(
      buildBookingMessage(
        isHourly
          ? { ...trip, service: "Hourly chauffeur", dropoff: `As directed (${hourlyDurationLabel})` }
          : trip,
        selectedCar,
        lang.toUpperCase(),
        isHourly && hourlyPriceAed !== null
          ? {
              aed: hourlyPriceAed,
              formatted: fmt(hourlyPriceAed),
              currencyCode: currency.code,
            }
          : undefined,
      ),
    );
    trackWhatsApp("booking_form");
    window.open(url, "_blank", "noopener,noreferrer");
    toast.success("Booking saved and WhatsApp opened.");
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
            [
              { id: created.id, trackingCode: created.trackingCode, createdAt: created.createdAt },
              ...saved,
            ].slice(0, 20),
          ),
        );
      } catch {
        // Ignore storage quota errors
      }

      setSuccessBooking({ id: created.id, trackingCode: created.trackingCode });
    } catch {
      setSubmissionError(
        "We couldn’t save your booking. Please check your connection and try again, or use WhatsApp.",
      );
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
    setCarSlug(preselected?.slug ?? featured[0]?.slug);
    setErrors({});
    setStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#e8f1f3_0%,_#f5f7f8_45%,_#f5f7f8_100%)] px-4 pb-32 pt-32 md:px-8 md:pt-40">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#185b78] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-full border border-[#185b78]/20 bg-white px-4 py-1.5 text-xs font-semibold text-[#185b78] shadow-xs"
            >
              {form.service} · {form.date} · {form.time} · {form.passengers} pax (Edit)
            </button>
          )}
        </div>

        <div className="mt-7 border-l-[3px] border-[#b88424] pl-4 sm:pl-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#9a7026]">
            LIMOVIA · PRIVATE CHAUFFEUR
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#13292e] md:text-[2.75rem]">
            {step === 1
              ? "Tell us about your trip"
              : step === 2
                ? "Choose your vehicle"
                : "Review & confirm booking"}
          </h1>
        </div>

        <ol className="mt-6 grid grid-cols-3 gap-2 sm:gap-3" aria-label="Booking steps">
          {(["Trip details", "Choose vehicle", "Review & book"] as const).map((label, i) => {
            const n = (i + 1) as 1 | 2 | 3;
            const active = step === n;
            const done = step > n;
            return (
              <li
                key={label}
                aria-current={active ? "step" : undefined}
                className={`flex min-w-0 items-center gap-1.5 rounded-xl border px-2 py-2.5 transition-colors sm:gap-2.5 sm:px-4 sm:py-3 ${
                  active
                    ? "border-[#185b78]/45 bg-white shadow-[0_6px_20px_rgba(24,91,120,.08)]"
                    : "border-[#dce6e9] bg-white/65"
                }`}
              >
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold sm:h-8 sm:w-8 sm:text-sm ${
                    done
                      ? "bg-[#1f8a5b] text-white"
                      : active
                        ? "bg-[#185b78] text-white"
                        : "bg-[#e3ecef] text-[#53666d]"
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : n}
                </span>
                <span className="min-w-0">
                  <span className="hidden text-[10px] font-bold uppercase tracking-[0.18em] text-[#7b8d93] sm:block">
                    Step {n}
                  </span>
                  <span className="block truncate text-[10px] font-bold text-[#13292e] sm:text-xs sm:font-semibold sm:text-sm">
                    {label}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>

        {step === 1 ? (
          <form
            onSubmit={goNext}
            noValidate
            className="mt-6 space-y-5 rounded-[28px] border border-white bg-white/95 p-4 shadow-[0_24px_70px_rgba(19,41,46,.09)] ring-1 ring-[#dce6e9]/80 sm:space-y-6 sm:p-6 md:p-8"
          >
            {preselected && (
              <div className="flex items-center gap-4 rounded-2xl border border-[#185b78]/15 bg-[#edf4f5] p-3">
                <img
                  src={preselected.image}
                  alt={`${preselected.brand} ${preselected.name}`}
                  className="h-16 w-24 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#185b78]">
                    Pre-selected car
                  </div>
                  <div className="truncate font-semibold text-[#13292e]">
                    {preselected.brand} {preselected.name}
                  </div>
                  <div className="text-xs text-[#53666d]">
                    {preselected.category} · {preselected.seats} seats
                  </div>
                </div>
              </div>
            )}

            {/* Section 1: Service & Route */}
            <div className="rounded-2xl border border-[#e1eaed] bg-white p-4 sm:p-5">
              <div className="flex items-center gap-3 border-b border-[#edf2f4] pb-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#eaf2f4] text-xs font-bold text-[#185b78]">
                  01
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#13292e]">Service &amp; route</h2>
                  <p className="mt-0.5 text-xs text-[#7b8d93]">
                    Where and when should we pick you up?
                  </p>
                </div>
              </div>
              <fieldset className="mt-3">
                <legend className="sr-only">Service</legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {([
                    { value: "Hourly chauffeur", label: "Hourly" },
                    { value: "City to City", label: "City to City Transfer" },
                  ] as const).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={form.service === opt.value}
                      onClick={() => set("service", opt.value)}
                      className={`rounded-xl border px-4 py-3 text-xs font-bold transition sm:text-sm ${
                        form.service === opt.value
                          ? "border-[#185b78] bg-[#185b78] text-white shadow-xs"
                          : "border-[#cfe0e6] bg-white text-[#13292e] hover:border-[#185b78]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              {isHourly && (
                <div className="mt-4">
                  <label className="text-xs font-bold uppercase tracking-[0.16em] text-[#53666d]">
                    Duration (min 2 hours, Half Day or Full Day)
                  </label>
                  <select
                    value={hourlyDuration}
                    onChange={(e) => setHourlyDuration(e.target.value)}
                    className={`${inputClass} mt-2 !pl-4`}
                  >
                    {Array.from({ length: 11 }, (_, i) => i + 2).map((hrs) => (
                      <option key={hrs} value={String(hrs)}>
                        {hrs} hours
                      </option>
                    ))}
                    <option value="half-day">Half Day</option>
                    <option value="full-day">Full Day</option>
                  </select>
                </div>
              )}

              <div className={`mt-5 grid gap-4 ${isHourly ? "md:grid-cols-1" : "md:grid-cols-2"}`}>
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#53666d]">
                    Pickup location <span className="text-[#c0392b]">*</span>
                  </span>
                  <div className="mt-2">
                    <LocationPicker
                      name="pickup"
                      value={form.pickup}
                      placeholder="Type or search any pickup location"
                      error={errors.pickup}
                      icon={<MapPin className="h-4 w-4" />}
                      onChangeText={(text) => {
                        set("pickup", text);
                        setPickupPlace(null);
                      }}
                      onSelectPlace={(place) => {
                        set("pickup", place.label);
                        setPickupPlace(place);
                      }}
                    />
                  </div>
                  {errors.pickup && (
                    <span role="alert" className="mt-1.5 block text-xs font-medium text-[#c0392b]">
                      {errors.pickup}
                    </span>
                  )}
                </div>
                {!isHourly && (
                  <div>
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#53666d]">
                      Drop-off location <span className="text-[#c0392b]">*</span>
                    </span>
                    <div className="mt-2">
                      <LocationPicker
                        name="dropoff"
                        value={form.dropoff}
                        placeholder="Type or search any drop-off location"
                        error={errors.dropoff}
                        icon={<Navigation className="h-4 w-4" />}
                        onChangeText={(text) => {
                          set("dropoff", text);
                          setDropoffPlace(null);
                        }}
                        onSelectPlace={(place) => {
                          set("dropoff", place.label);
                          setDropoffPlace(place);
                        }}
                      />
                    </div>
                    {errors.dropoff && (
                      <span role="alert" className="mt-1.5 block text-xs font-medium text-[#c0392b]">
                        {errors.dropoff}
                      </span>
                    )}
                  </div>
                )}
                <Field label="Date" error={errors.date} icon={<CalendarDays className="h-4 w-4" />}>
                  <input
                    name="date"
                    type="date"
                    required
                    min={today || undefined}
                    value={form.date}
                    onChange={(e) => {
                      const nextDate = e.target.value;
                      set("date", nextDate);
                      if (nextDate === today && form.time && currentTime && form.time < currentTime) {
                        set("time", "");
                      }
                    }}
                    className={inputClass}
                  />
                </Field>
                <Field label="Pickup time" error={errors.time} icon={<Clock className="h-4 w-4" />}>
                  <input
                    name="time"
                    type="time"
                    required
                    min={form.date === today ? currentTime : undefined}
                    value={form.time}
                    onChange={(e) => {
                      const nextTime = e.target.value;
                      if (form.date === today && currentTime && nextTime && nextTime < currentTime) {
                        setErrors((prev) => ({
                          ...prev,
                          time: "Choose a future time for today",
                        }));
                        return;
                      }
                      set("time", nextTime);
                    }}
                    className={inputClass}
                  />
                </Field>
              </div>

              {pickupPlace && dropoffPlace && (
                <LiveRouteMap
                  pickup={pickupPlace}
                  dropoff={dropoffPlace}
                  route={routeInfo}
                  loading={routeLoading}
                />
              )}
            </div>

            {/* Section 2: Capacity & Flight */}
            <div className="rounded-2xl border border-[#e1eaed] bg-white p-4 sm:p-5">
              <div className="flex items-center gap-3 border-b border-[#edf2f4] pb-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#fbf4e4] text-xs font-bold text-[#946d25]">
                  02
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#13292e]">Passengers &amp; luggage</h2>
                  <p className="mt-0.5 text-xs text-[#7b8d93]">
                    Help us prepare the right vehicle.
                  </p>
                </div>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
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
              <div className="mt-4">
                <Field
                  label="Flight number"
                  optional
                  error={errors.flight}
                  icon={<Plane className="h-4 w-4" />}
                >
                  <input
                    name="flight"
                    value={form.flight}
                    onChange={(e) => set("flight", e.target.value)}
                    placeholder="EK203 (for automatic flight tracking)"
                    maxLength={20}
                    autoComplete="off"
                    className={inputClass}
                  />
                </Field>
              </div>
            </div>

            {/* Section 3: Passenger Contact */}
            <div className="rounded-2xl border border-[#e1eaed] bg-white p-4 sm:p-5">
              <div className="flex items-center gap-3 border-b border-[#edf2f4] pb-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#eaf5ee] text-xs font-bold text-[#24744a]">
                  03
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#13292e]">Contact details</h2>
                  <p className="mt-0.5 text-xs text-[#7b8d93]">
                    Where should we send your confirmation?
                  </p>
                </div>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <Field label="Full name" error={errors.fullName}>
                  <input
                    name="name"
                    required
                    value={form.fullName}
                    onChange={(e) => set("fullName", e.target.value)}
                    placeholder="Your full name"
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
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#173f50] px-6 py-4 text-sm font-bold text-white shadow-[0_10px_24px_rgba(19,41,46,.18)] transition hover:bg-[#185b78] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#185b78]"
            >
              {preselected ? "Review & Book" : "Next: Choose your car"} <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : step === 2 ? (
          <div className="mt-5 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
            <div className="min-w-0">
              {/* Mobile & Desktop Trip Summary Pill */}
              <div className="mb-4 flex min-w-0 items-center justify-between gap-2 overflow-hidden rounded-2xl border border-[#185b78]/20 bg-white px-3 py-2.5 shadow-xs">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  aria-label="Back to trip details"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#edf4f5] text-[#185b78]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="min-w-0 flex-1 text-center">
                  <div className="truncate text-xs font-bold text-[#13292e] sm:text-sm">
                    {form.pickup || "Pickup"} <span className="text-[#b88424]">→</span>{" "}
                    {form.dropoff || "Drop-off"}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-[#53666d]">
                    <span>
                      {form.date} · {form.time} · {form.passengers} pax
                    </span>
                    {routeInfo && (
                      <span className="rounded-full bg-[#edf4f5] px-2 py-0.5 font-bold text-[#185b78]">
                        {routeInfo.distanceKm} km · ~{routeInfo.durationMin} min ·{" "}
                        {routeInfo.source === "google"
                          ? "Google route"
                          : routeInfo.source === "osrm"
                            ? "Road route"
                            : "Estimated"}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="shrink-0 rounded-full border border-[#185b78]/20 px-2.5 py-1 text-[11px] font-bold text-[#185b78]"
                >
                  Edit
                </button>
              </div>

              {/* Mobile currency selector strip */}
              <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-[#e5eef1] bg-white px-3 py-2 lg:hidden">
                <span className="text-xs font-semibold text-[#53666d]">Show prices in</span>
                <CurrencySelector />
              </div>

              {/* Category Filter Pills */}
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {(["All", "Sedan", "SUV", "Van"] as const).map((tab) => {
                    const active = vehicleFilter === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setVehicleFilter(tab)}
                        className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                          active
                            ? "border-[#185b78] bg-[#185b78] text-white"
                            : "border-[#cfe0e6] bg-white text-[#13292e] hover:border-[#185b78]"
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>
                <span className="hidden shrink-0 text-xs font-semibold text-[#53666d] sm:inline">
                  {visibleCars.length} options
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label="Choose your vehicle"
                className="grid min-w-0 gap-4"
              >
                {visibleCars.map((car) => {
                  const selected = car.slug === carSlug;
                  const quote = getCarBookingQuote(car, form.service);
                  const dp = routeInfo
                    ? calculateCarDistancePrice(car, routeInfo.distanceKm, form.service)
                    : null;
                  const fits = form.passengers <= car.seats;
                  const isExpanded = expandedIncluded[car.slug] ?? false;

                  return (
                    <div
                      key={car.slug}
                      role="radio"
                      aria-checked={selected}
                      tabIndex={0}
                      onClick={() => setCarSlug(car.slug)}
                      onKeyDown={(e) => {
                        if (e.key === " ") {
                          e.preventDefault();
                          setCarSlug(car.slug);
                        } else if (e.key === "Enter") {
                          e.preventDefault();
                          setCarSlug(car.slug);
                          setStep(3);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }
                      }}
                      className={`group flex w-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white text-left transition sm:grid sm:grid-cols-[175px_minmax(0,1fr)_165px] ${
                        selected
                          ? "border-[#185b78] shadow-[0_14px_34px_rgba(24,91,120,.18)] ring-2 ring-[#185b78]/25"
                          : "border-[#185b78]/15 shadow-[0_6px_20px_rgba(19,41,46,.06)] hover:border-[#185b78]/45"
                      }`}
                    >
                      {/* Left / Top: Car Image (full vehicle visible on mobile) */}
                      <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-[#edf4f5] sm:aspect-auto sm:h-full sm:min-h-[145px]">
                        <img
                          src={car.image}
                          alt={`${car.brand} ${car.name}`}
                          loading="lazy"
                          className="h-full w-full object-contain sm:object-cover"
                        />
                        {selected && (
                          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#185b78] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                            <Check className="h-3 w-3" /> Selected
                          </span>
                        )}
                        <span className="absolute right-2.5 top-2.5 rounded-full bg-[#fbf4e4] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a6316] sm:hidden">
                          {car.category}
                        </span>
                      </div>

                      {/* Middle: Car Details */}
                      <div className="flex min-w-0 flex-col justify-center p-3.5 sm:p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg font-bold text-[#13292e]">{car.name}</h2>
                          <span className="hidden rounded-full border border-[#cfe0e6] bg-[#edf4f5] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#185b78] sm:inline">
                            {car.category}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#68777b]">
                          {car.brand} {car.name} or similar · {car.tagline}
                        </p>

                        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                          <span className="inline-flex items-center gap-1 font-semibold text-[#13292e]">
                            <Users className="h-3.5 w-3.5 text-[#185b78]" /> Up to {car.seats}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#13292e]">
                            <Briefcase className="h-3.5 w-3.5 text-[#185b78]" />{" "}
                            {quote.luggageCapacity}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#53666d]">
                            <Clock className="h-3.5 w-3.5 text-[#185b78]" /> 10 min free waiting
                          </span>
                        </div>

                        <div
                          className={`mt-2 inline-flex items-center gap-1 text-xs font-semibold ${fits ? "text-[#185b78]" : "text-[#8a6316]"}`}
                        >
                          <Check className="h-3.5 w-3.5" />
                          {fits
                            ? `Fits your ${form.passengers} pax & ${form.luggage} bags`
                            : `Seats ${car.seats} (extra car available)`}
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedIncluded((prev) => ({ ...prev, [car.slug]: !isExpanded }));
                            }}
                            className="inline-flex items-center gap-1 font-bold text-[#185b78] hover:underline"
                          >
                            {isExpanded ? "Hide included" : "Included"}
                            <ChevronUp
                              className={`h-3.5 w-3.5 transition-transform ${isExpanded ? "" : "rotate-180"}`}
                            />
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#edf2f4] pt-2.5">
                            {quote.included.map((perk) => (
                              <span
                                key={perk}
                                className="inline-flex items-center gap-1 rounded-full bg-[#f4f7f8] px-2.5 py-1 text-[11px] font-medium text-[#13292e]"
                              >
                                {PERK_ICONS[perk]}
                                {perk}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Right / Bottom: Price / Select Column */}
                      <div className="flex flex-row items-center justify-between border-t border-[#edf2f4] bg-[#fafcfd] px-4 py-3 sm:flex-col sm:justify-center sm:border-l sm:border-t-0 sm:text-center">
                        {isHourly ? (
                          (() => {
                            const rate =
                              hourlyDuration === "full-day"
                                ? car.rates?.fullDay ?? null
                                : hourlyDuration === "half-day"
                                  ? car.rates?.halfDay ?? null
                                  : car.rates?.hourly
                                    ? car.rates.hourly * Number(hourlyDuration)
                                    : null;
                            return rate !== null ? (
                              <div>
                                <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#b88424]">
                                  {hourlyDurationLabel}
                                </div>
                                <div className="mt-0.5 text-xl font-extrabold text-[#185b78]">
                                  {fmt(rate)}
                                </div>
                                <div className="text-[11px] font-medium text-[#53666d]">
                                  All fees included
                                </div>
                              </div>
                            ) : (
                              <div>
                                <div className="text-xs font-bold text-[#185b78]">
                                  Contact us for rates
                                </div>
                                <div className="text-[11px] text-[#7b8d93]">Chauffeur included</div>
                              </div>
                            );
                          })()
                        ) : (
                          <div>
                            <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#b88424]">
                              City to City
                            </div>
                            <div className="mt-0.5 text-xs font-bold text-[#185b78]">
                              Price confirmed by team
                            </div>
                            <div className="text-[11px] text-[#7b8d93]">Admin will contact you</div>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCarSlug(car.slug);
                            setStep(3);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="rounded-full bg-[#185b78] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#2a91ad] sm:mt-2.5 sm:w-full"
                        >
                          Continue →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                {!showAll && (
                  <button
                    type="button"
                    onClick={() => setShowAll(true)}
                    className="rounded-full border border-[#185b78]/30 bg-white px-5 py-2.5 text-xs font-bold text-[#185b78] transition hover:border-[#185b78]"
                  >
                    Show all {cars.length} vehicles
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#cfe0e6] bg-white px-5 py-2.5 text-xs font-bold text-[#13292e] transition hover:border-[#185b78]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to trip details
                </button>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#53666d]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#b88424]" /> Free cancellation up to 24h
                  before pickup
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 text-[#b88424]" /> Licensed UAE chauffeurs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#b88424]" /> 24/7 live support
                </span>
              </div>
            </div>

            {/* Right Sticky Booking Summary Sidebar */}
            <aside className="h-fit rounded-3xl border border-[#185b78]/15 bg-white p-5 shadow-[0_14px_38px_rgba(19,41,46,.08)] lg:sticky lg:top-28">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#13292e]">Booking summary</h2>
                <span className="rounded-full bg-[#edf4f5] px-2.5 py-0.5 text-[10px] font-bold text-[#185b78]">
                  {form.service}
                </span>
              </div>

              {/* Currency Selector */}
              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#e5eef1] bg-[#f9fbfb] px-3 py-2">
                <span className="text-xs font-semibold text-[#53666d]">Show prices in</span>
                <CurrencySelector />
              </div>

              {routeInfo && (
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-[#f4f7f8] p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#7b8d93]">
                      Distance
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-[#13292e]">
                      {routeInfo.distanceKm} km
                    </div>
                    <div className="text-[10px] text-[#7b9099]">
                      {routeInfo.source === "google"
                        ? "Google driving route"
                        : routeInfo.source === "osrm"
                          ? "Road route estimate"
                          : "Estimated from coordinates"}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#f4f7f8] p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#7b8d93]">
                      Travel time
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-[#13292e]">
                      ~{routeInfo.durationMin} min
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-4 rounded-2xl border border-[#e5eef1] bg-[#f9fbfb] p-3">
                {selectedCar ? (
                  <div className="flex items-center gap-3">
                    <img
                      src={selectedCar.image}
                      alt={`${selectedCar.brand} ${selectedCar.name}`}
                      className="h-12 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[#13292e]">
                        {selectedCar.brand} {selectedCar.name}
                      </div>
                      <div className="text-xs text-[#68777b]">{selectedCar.category}</div>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-[#7b8d93]">Choose a vehicle option to continue.</div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#e5eef1] pt-4">
                <div>
                  <div className="text-sm font-bold text-[#13292e]">Final total</div>
                  <div className="text-[11px] text-[#7b8d93]">
                    {selectedDistancePrice ? "Includes all fees" : "Confirmed by concierge"}
                  </div>
                </div>
                <div className="text-right text-xl font-extrabold text-[#185b78]">
                  {isHourly
                    ? hourlyPriceAed !== null
                      ? fmt(hourlyPriceAed)
                      : <span className="text-sm font-bold">Contact us for rates</span>
                    : <span className="text-sm font-bold">Confirmed by team</span>}
                </div>
              </div>

              <button
                type="button"
                disabled={!selectedCar}
                onClick={() => {
                  setStep(3);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#185b78] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#2a91ad] disabled:opacity-50"
              >
                Continue to Review <ArrowRight className="h-4 w-4" />
              </button>
              <p className="mt-3 text-center text-[11px] text-[#7b8d93]">
                Free cancellation up to 24h before pickup
              </p>
            </aside>
          </div>
        ) : (
          <div className="mt-5 rounded-3xl border border-[#185b78]/15 bg-white p-5 shadow-[0_18px_50px_rgba(19,41,46,.08)] md:p-9">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5eef1] pb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#b88424]">
                  Final Review
                </div>
                <h2 className="mt-1 text-2xl font-bold text-[#13292e]">
                  Confirm all booking details
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dff3e7] px-3.5 py-1.5 text-xs font-bold text-[#1f8a5b]">
                <ShieldCheck className="h-4 w-4" /> Free 24h cancellation
              </span>
            </div>

            {selectedCar && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#185b78]/15 bg-[#edf4f5] p-4">
                <div className="flex items-center gap-4">
                  <img
                    src={selectedCar.image}
                    alt={`${selectedCar.brand} ${selectedCar.name}`}
                    className="h-16 w-24 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#185b78]">
                      Selected vehicle
                    </div>
                    <div className="truncate text-lg font-bold text-[#13292e]">
                      {selectedCar.brand} {selectedCar.name}
                    </div>
                    <div className="text-xs text-[#53666d]">
                      {selectedCar.category} · {selectedCar.seats} seats ·{" "}
                      {selectedQuote?.unitLabel}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="rounded-full border border-[#185b78]/25 bg-white px-4 py-2 text-xs font-bold text-[#185b78]"
                >
                  Change car
                </button>
              </div>
            )}

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-[#e5eef1] bg-[#f9fbfb] p-4">
                <div className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#185b78]">
                  Trip Itinerary
                </div>
                <dl className="space-y-2.5 text-sm">
                  <Row label="Service" value={form.service} />
                  <Row label="Pickup" value={form.pickup} />
                  <Row label="Drop-off" value={form.dropoff} />
                  <Row label="Date & Time" value={`${form.date} · ${form.time}`} />
                  <Row
                    label="Capacity"
                    value={`${form.passengers} passengers · ${form.luggage} bags`}
                  />
                  {form.flight && <Row label="Flight" value={form.flight} />}
                </dl>
              </div>

              <div className="rounded-2xl border border-[#e5eef1] bg-[#f9fbfb] p-4">
                <div className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#185b78]">
                  Passenger &amp; Contact
                </div>
                <dl className="space-y-2.5 text-sm">
                  <Row label="Name" value={form.fullName} />
                  <Row label="Email" value={form.email} />
                  <Row label="Phone" value={form.phone} />
                  {form.notes && <Row label="Notes" value={form.notes} />}
                </dl>
              </div>
            </div>

            {/* Payment & Rate Summary */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#185b78]/20 bg-[#edf4f5] px-5 py-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#185b78]">
                  Payment
                </div>
                <div className="text-sm font-semibold text-[#13292e]">
                  {isHourly ? `${hourlyDurationLabel} rate` : "City to City Transfer"}
                </div>
                {!isHourly && (
                  <p className="mt-0.5 text-xs text-[#53666d]">
                    Our team will contact you shortly with the exact price based on your pickup &amp; drop-off locations.
                  </p>
                )}
              </div>
              <div className="text-right">
                {isHourly ? (
                  hourlyPriceAed !== null ? (
                    <div className="text-2xl font-extrabold text-[#185b78]">{fmt(hourlyPriceAed)}</div>
                  ) : (
                    <div className="text-base font-bold text-[#185b78]">Contact us for rates</div>
                  )
                ) : (
                  <div className="text-sm font-bold text-[#185b78]">Price confirmed by team</div>
                )}
              </div>
            </div>

            {tooManySeats && selectedCar && (
              <p
                role="status"
                className="mt-4 rounded-xl border border-[#b88424]/40 bg-[#fbf4e4] px-3 py-2 text-xs text-[#7a5a14]"
              >
                This car seats {selectedCar.seats}. For {form.passengers} passengers, choose a
                larger car or we&apos;ll arrange an extra vehicle.
              </p>
            )}

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={submitWebsiteBooking}
                disabled={!selectedCar || isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#185b78] px-5 py-4 text-sm font-bold text-white shadow-[0_12px_28px_rgba(24,91,120,.24)] transition hover:bg-[#2a91ad] disabled:cursor-not-allowed disabled:bg-[#b9c7cb] disabled:shadow-none"
              >
                {isSubmitting ? "Confirming booking…" : "Confirm & Book Through Website"}
              </button>
              <button
                type="button"
                onClick={send}
                disabled={!selectedCar || isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1f8a5b] px-5 py-4 text-sm font-bold text-white shadow-[0_12px_28px_rgba(31,138,91,.25)] transition hover:bg-[#25a06a] disabled:cursor-not-allowed disabled:bg-[#b9c7cb] disabled:shadow-none"
              >
                <MessageCircle className="h-4 w-4" /> Send booking on WhatsApp
              </button>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[#cfe0e6] px-5 py-3 text-sm font-semibold text-[#13292e] transition hover:border-[#185b78]"
              >
                <ArrowLeft className="h-4 w-4" /> Edit trip details
              </button>
            </div>
          </div>
        )}

        {submissionError && (
          <div
            role="alert"
            className="fixed bottom-4 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-2xl border border-[#c0392b]/25 bg-white px-4 py-3 text-sm font-medium text-[#8f2d24] shadow-[0_12px_32px_rgba(19,41,46,.18)]"
          >
            {submissionError}
          </div>
        )}

        {successBooking && (
          <div className="fixed inset-0 z-[100] grid place-items-center bg-[#13292e]/55 px-5 backdrop-blur-sm">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-success-title"
              className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl"
            >
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#dff3e7] text-[#1f8a5b]">
                <Check className="h-8 w-8" />
              </div>
              <h2 id="booking-success-title" className="mt-5 text-2xl font-bold text-[#13292e]">
                Booking received
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#68777b]">
                Your booking is securely saved and awaiting admin approval. Keep these details to
                track your ride anytime:
              </p>

              <div className="mt-5 space-y-2.5 rounded-2xl border border-[#185b78]/15 bg-[#f4f7f8] p-4 text-left">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7b8d93]">
                      Booking ID
                    </div>
                    <div className="font-mono text-base font-bold text-[#13292e]">
                      {successBooking.id}
                    </div>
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
                <div className="flex items-center justify-between gap-2 border-t border-[#185b78]/10 pt-2.5">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7b8d93]">
                      Security Tracking PIN
                    </div>
                    <div className="font-mono text-base font-bold text-[#b88424]">
                      {successBooking.trackingCode}
                    </div>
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
      <span className="text-[11px] font-semibold tracking-[0.04em] text-[#435960]">
        {label}
        {optional ? (
          <span className="ml-1 font-medium normal-case tracking-normal text-[#9aabb0]">
            (optional)
          </span>
        ) : (
          <span className="text-[#c0392b]"> *</span>
        )}
      </span>
      <span className={`relative mt-2 block ${error ? "[&_input]:border-[#c0392b]" : ""}`}>
        {icon && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#185b78]">
            {icon}
          </span>
        )}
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
    <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3">
      <dt className="text-[#7b8d93]">{label}</dt>
      <dd className="break-words font-semibold text-[#13292e]">{value}</dd>
    </div>
  );
}
