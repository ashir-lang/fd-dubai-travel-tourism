import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  KeyRound,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
  XCircle,
} from "lucide-react";
import { buildPageMeta } from "@/lib/seo";
import { trackCustomerBooking } from "@/lib/booking-store";
import { bookingStatusLabel, type PublicTrackedBooking } from "@/lib/booking-types";
import { PHONE, TEL, wa } from "@/lib/cars";

export const Route = createFileRoute("/track")({
  validateSearch: (search: Record<string, unknown>): { id?: string; code?: string } => {
    const id = typeof search["id"] === "string" ? search["id"].trim() : undefined;
    const code = typeof search["code"] === "string" ? search["code"].trim() : undefined;
    return { ...(id ? { id } : {}), ...(code ? { code } : {}) };
  },
  head: () =>
    buildPageMeta({
      title: "Track Your Booking",
      description:
        "Securely check the live approval status, vehicle details, and chauffeur confirmation for your LIMOVIA TOURISM booking.",
      path: "/track",
    }),
  component: TrackBookingPage,
});

type RecentBookingHint = {
  id: string;
  trackingCode: string;
  createdAt?: string;
};

function TrackBookingPage() {
  const search = Route.useSearch();
  const [bookingId, setBookingId] = useState(search.id ?? "");
  const [verifier, setVerifier] = useState(search.code ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<PublicTrackedBooking | null>(null);
  const [recentBookings, setRecentBookings] = useState<RecentBookingHint[]>([]);

  const performLookup = useCallback(async (idValue: string, verifierValue: string) => {
    const cleanId = idValue.trim();
    const cleanVerifier = verifierValue.trim();
    if (!cleanId || !cleanVerifier) {
      setError("Enter both your Booking ID and your Email, Phone, or Tracking PIN.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await trackCustomerBooking({
        data: { bookingId: cleanId, verifier: cleanVerifier },
      });
      if (!result.found) {
        setBooking(null);
        setError(result.message);
      } else {
        setBooking(result.booking);
      }
    } catch {
      setError("Unable to verify booking right now. Please check your details and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("limovia-my-bookings") || "[]") as RecentBookingHint[];
      if (Array.isArray(stored)) setRecentBookings(stored.slice(0, 5));
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (search.id && search.code) {
      void performLookup(search.id, search.code);
    }
  }, [search.id, search.code, performLookup]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void performLookup(bookingId, verifier);
  };

  const stepIndex =
    booking?.status === "Confirmed"
      ? 3
      : booking?.status === "Called"
        ? 2
        : booking?.status === "New"
          ? 1
          : 0;

  return (
    <section className="min-h-screen bg-[#f4f7f8] px-4 pb-28 pt-32 md:px-8 md:pt-40">
      <div className="mx-auto max-w-4xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-[#185b78] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#b88424]">Live Reservation Status</p>
            <h1 className="mt-2 text-3xl text-[#13292e] md:text-[2.6rem]">Track your booking</h1>
            <p className="mt-2 max-w-2xl text-sm text-[#53666d]">
              Enter your Booking ID along with your Email, Phone number, or Tracking PIN to securely view real-time approval and chauffeur dispatch details.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1f8a5b]/25 bg-[#dff3e7]/70 px-3.5 py-1.5 text-xs font-semibold text-[#1f8a5b]">
            <ShieldCheck className="h-4 w-4" /> Verified Private Lookup
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-3xl border border-[#185b78]/15 bg-white p-5 shadow-[0_18px_50px_rgba(19,41,46,.08)] md:p-8"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#53666d]">
                Booking ID <span className="text-[#c0392b]">*</span>
              </span>
              <span className="relative mt-2 block">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#185b78]" />
                <input
                  value={bookingId}
                  onChange={(e) => setBookingId(e.target.value)}
                  placeholder="LM-2612-XXXX"
                  required
                  className="w-full rounded-xl border border-[#cfe0e6] bg-white py-3 pl-11 pr-4 font-mono text-[15px] uppercase text-[#13292e] outline-hidden transition placeholder:font-sans placeholder:normal-case placeholder:text-[#9aabb0] focus:border-[#185b78] focus:ring-3 focus:ring-[#185b78]/15"
                />
              </span>
            </label>

            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#53666d]">
                Email, Phone, or Tracking PIN <span className="text-[#c0392b]">*</span>
              </span>
              <span className="relative mt-2 block">
                <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#185b78]" />
                <input
                  value={verifier}
                  onChange={(e) => setVerifier(e.target.value)}
                  placeholder="you@example.com or 6-char PIN"
                  required
                  className="w-full rounded-xl border border-[#cfe0e6] bg-white py-3 pl-11 pr-4 text-[15px] text-[#13292e] outline-hidden transition placeholder:text-[#9aabb0] focus:border-[#185b78] focus:ring-3 focus:ring-[#185b78]/15"
                />
              </span>
            </label>
          </div>

          {recentBookings.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#7b8d93]">Recent on this device:</span>
              {recentBookings.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setBookingId(item.id);
                    setVerifier(item.trackingCode);
                    void performLookup(item.id, item.trackingCode);
                  }}
                  className="rounded-full border border-[#185b78]/20 bg-[#edf4f5] px-3 py-1 font-mono text-xs font-semibold text-[#185b78] transition hover:border-[#185b78]"
                >
                  {item.id}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div role="alert" className="mt-4 rounded-xl border border-[#c0392b]/25 bg-[#fdf2f2] px-4 py-3 text-sm font-medium text-[#8f2d24]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#185b78] px-6 py-4 text-sm font-bold uppercase tracking-[0.16em] text-white shadow-[0_12px_28px_rgba(24,91,120,.24)] transition hover:bg-[#2a91ad] disabled:opacity-60"
          >
            {loading ? "Checking status…" : "Track booking"}
          </button>
        </form>

        {booking && (
          <div className="mt-6 rounded-3xl border border-[#185b78]/15 bg-white p-5 shadow-[0_18px_50px_rgba(19,41,46,.08)] md:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e5eef1] pb-5">
              <div>
                <div className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#b88424]">
                  {booking.id} · Booked {new Date(booking.createdAt).toLocaleString()}
                </div>
                <h2 className="mt-1 text-2xl font-bold text-[#13292e]">{booking.fullName}</h2>
                <p className="mt-1 text-sm text-[#53666d]">
                  {booking.car} ({booking.category}) · {booking.service}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold ${
                    booking.status === "Confirmed"
                      ? "bg-[#dff3e7] text-[#1f8a5b]"
                      : booking.status === "Cancelled"
                        ? "bg-[#fde8e8] text-[#b91c1c]"
                        : booking.status === "Called"
                          ? "bg-[#e3eff7] text-[#185b78]"
                          : "bg-[#fbf4e4] text-[#8a6316]"
                  }`}
                >
                  {booking.status === "Confirmed" ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : booking.status === "Cancelled" ? (
                    <XCircle className="h-4 w-4" />
                  ) : (
                    <Clock3 className="h-4 w-4" />
                  )}
                  {bookingStatusLabel(booking.status)}
                </span>
                <button
                  type="button"
                  onClick={() => void performLookup(booking.id, verifier)}
                  aria-label="Refresh booking status"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[#cfe0e6] text-[#185b78] transition hover:border-[#185b78]"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                </button>
              </div>
            </div>

            {booking.status !== "Cancelled" ? (
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[
                  { n: 1, title: "Booking Saved", sub: "Request received securely" },
                  { n: 2, title: "Dispatch Review", sub: "Team verifying itinerary" },
                  { n: 3, title: "Approved", sub: "Chauffeur confirmed" },
                ].map((stage) => {
                  const active = stepIndex >= stage.n;
                  return (
                    <div
                      key={stage.n}
                      className={`rounded-2xl border p-4 ${
                        active ? "border-[#1f8a5b]/30 bg-[#f2fbf6]" : "border-[#e5eef1] bg-[#f9fbfb]"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${
                            active ? "bg-[#1f8a5b] text-white" : "bg-[#dce6e9] text-[#53666d]"
                          }`}
                        >
                          {active ? "✓" : stage.n}
                        </span>
                        <span className="text-sm font-bold text-[#13292e]">{stage.title}</span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#53666d]">{stage.sub}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-[#f5c2c2] bg-[#fdf2f2] p-4 text-sm text-[#8f2d24]">
                This booking has been cancelled. Contact our 24/7 concierge if you need to rebook or reschedule.
              </div>
            )}

            {(booking.chauffeurInfo || booking.adminNote) && (
              <div className="mt-5 rounded-2xl border border-[#185b78]/20 bg-[#edf4f5] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#185b78]">
                  <UserCheck className="h-4 w-4" /> Dispatch &amp; Chauffeur Update
                </div>
                {booking.chauffeurInfo && (
                  <p className="mt-2 text-sm font-semibold text-[#13292e]">{booking.chauffeurInfo}</p>
                )}
                {booking.adminNote && (
                  <p className="mt-1 text-sm text-[#35525a]">{booking.adminNote}</p>
                )}
              </div>
            )}

            <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl bg-[#f7f9fa] p-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#7b8d93]">
                  <MapPin className="h-3.5 w-3.5 text-[#185b78]" /> Pickup
                </dt>
                <dd className="mt-1 font-semibold text-[#13292e]">{booking.pickup}</dd>
              </div>
              <div className="rounded-xl bg-[#f7f9fa] p-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#7b8d93]">
                  <Navigation className="h-3.5 w-3.5 text-[#185b78]" /> Drop-off
                </dt>
                <dd className="mt-1 font-semibold text-[#13292e]">{booking.dropoff}</dd>
              </div>
              <div className="rounded-xl bg-[#f7f9fa] p-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#7b8d93]">
                  <CalendarDays className="h-3.5 w-3.5 text-[#185b78]" /> Date &amp; Time
                </dt>
                <dd className="mt-1 font-semibold text-[#13292e]">
                  {booking.date} · {booking.time}
                </dd>
              </div>
              <div className="rounded-xl bg-[#f7f9fa] p-3.5">
                <dt className="text-xs font-bold uppercase tracking-[0.14em] text-[#7b8d93]">Passengers &amp; Luggage</dt>
                <dd className="mt-1 font-semibold text-[#13292e]">
                  {booking.passengers} passengers · {booking.luggage} bags
                </dd>
              </div>
              {booking.flight && (
                <div className="rounded-xl bg-[#f7f9fa] p-3.5">
                  <dt className="text-xs font-bold uppercase tracking-[0.14em] text-[#7b8d93]">Flight Number</dt>
                  <dd className="mt-1 font-semibold text-[#13292e]">{booking.flight}</dd>
                </div>
              )}
              {booking.notes && (
                <div className="rounded-xl bg-[#f7f9fa] p-3.5 sm:col-span-2 lg:col-span-3">
                  <dt className="text-xs font-bold uppercase tracking-[0.14em] text-[#7b8d93]">Special Requests</dt>
                  <dd className="mt-1 font-semibold text-[#13292e]">{booking.notes}</dd>
                </div>
              )}
            </dl>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-[#e5eef1] pt-5">
              <a
                href={wa(`Hello LIMOVIA, I am checking on Booking ${booking.id} (${booking.car} on ${booking.date}).`)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#1f8a5b] px-5 py-2.5 text-xs font-bold text-white"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp Concierge
              </a>
              <a
                href={TEL}
                className="inline-flex items-center gap-2 rounded-full border border-[#185b78]/25 px-5 py-2.5 text-xs font-bold text-[#185b78]"
              >
                <Phone className="h-4 w-4" /> Call {PHONE}
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
