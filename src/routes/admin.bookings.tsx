import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Phone, Search, Trash2, CheckCircle2, Clock3 } from "lucide-react";
import { buildPageMeta } from "@/lib/seo";
import { deleteServerBooking, listServerBookings, updateServerBooking } from "@/lib/booking-store";

export const Route = createFileRoute("/admin/bookings")({
  head: () => buildPageMeta({ title: "Private Booking Queue", description: "Private booking queue", path: "/admin/bookings", noIndex: true }),
  component: BookingQueue,
});

type Booking = {
  id: string;
  createdAt: string;
  status: "New" | "Called" | "Confirmed" | "Cancelled";
  car: string;
  category: string;
  service: string;
  pickup: string;
  dropoff: string;
  date: string;
  time: string;
  passengers: number;
  luggage: number;
  flight: string;
  fullName: string;
  phone: string;
  notes: string;
  language: string;
};

const ADMIN_PASSWORD = "malik1919@";

function BookingQueue() {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem("limovia-admin") === "true");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState("");
  const [invalidPassword, setInvalidPassword] = useState(false);

  useEffect(() => {
    if (!unlocked) return;
    const refresh = async () => {
      const local = JSON.parse(localStorage.getItem("limovia-booking-queue") || "[]") as Booking[];
      try {
        const server = await listServerBookings({});
        setBookings(server.configured ? server.bookings : local);
      } catch {
        setBookings(local);
      }
    };
    refresh();
    window.addEventListener("limovia-booking-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("limovia-booking-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [unlocked]);

  const unlock = (event: React.FormEvent) => {
    event.preventDefault();
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem("limovia-admin", "true");
      setUnlocked(true);
      setPassword("");
      setInvalidPassword(false);
    } else {
      setPassword("");
      setInvalidPassword(true);
    }
  };

  const save = (next: Booking[]) => {
    setBookings(next);
    localStorage.setItem("limovia-booking-queue", JSON.stringify(next));
  };

  const updateStatus = (id: string, status: Booking["status"]) => {
    save(bookings.map((booking) => booking.id === id ? { ...booking, status } : booking));
    void updateServerBooking({ data: { id, status } }).catch(() => undefined);
  };

  const remove = (id: string) => {
    save(bookings.filter((booking) => booking.id !== id));
    void deleteServerBooking({ data: { id } }).catch(() => undefined);
  };

  if (!unlocked) {
    return (
      <section className="min-h-screen bg-[#f4f7f8] px-5 pt-36 md:pt-44">
        <form onSubmit={unlock} className="mx-auto max-w-sm rounded-3xl border border-[#185b78]/15 bg-white p-6 shadow-[0_18px_50px_rgba(19,41,46,.10)]">
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#b88424]">Private area</div>
          <h1 className="mt-2 text-3xl text-[#13292e]">Booking queue</h1>
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Admin password" className="mt-6 w-full rounded-xl border border-[#cfe0e6] px-4 py-3 outline-none focus:border-[#185b78]" />
          {invalidPassword && <p className="mt-3 text-sm font-medium text-red-600">Incorrect admin password.</p>}
          <button type="submit" className="mt-4 w-full rounded-full bg-[#185b78] px-5 py-3 text-sm font-bold text-white">Open queue</button>
        </form>
      </section>
    );
  }

  const filtered = bookings.filter((booking) => `${booking.fullName} ${booking.phone} ${booking.car} ${booking.pickup} ${booking.dropoff}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <section className="min-h-screen bg-[#f4f7f8] px-4 pb-24 pt-32 md:px-8 md:pt-40">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#b88424]">Private booking management</div>
            <h1 className="mt-2 text-4xl text-[#13292e]">Booking queue</h1>
          </div>
          <button type="button" onClick={() => { sessionStorage.removeItem("limovia-admin"); setUnlocked(false); }} className="rounded-full border border-[#185b78]/20 px-4 py-2 text-sm font-semibold text-[#185b78]">Lock</button>
        </div>

        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-[#185b78]/15 bg-white px-4">
          <Search className="h-4 w-4 text-[#7b8d93]" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, phone, car or location" className="w-full py-3 text-sm outline-none" />
        </div>

        {filtered.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[#185b78]/10 bg-white p-8 text-center text-sm text-[#68777b]">No bookings found.</div>
        ) : (
          <div className="mt-6 grid gap-4">
            {filtered.map((booking) => (
              <article key={booking.id} className="rounded-2xl border border-[#185b78]/15 bg-white p-5 shadow-[0_10px_30px_-24px_rgba(24,91,120,.5)]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#b88424]">{booking.id} · {new Date(booking.createdAt).toLocaleString()}</div>
                    <h2 className="mt-1 text-xl font-bold text-[#13292e]">{booking.fullName}</h2>
                    <div className="mt-1 text-sm text-[#68777b]">{booking.car} · {booking.service}</div>
                  </div>
                  <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${booking.status === "Confirmed" ? "bg-[#dff3e7] text-[#1f8a5b]" : booking.status === "New" ? "bg-[#edf4f5] text-[#185b78]" : "bg-[#f3efe3] text-[#7a5a14]"}`}>{booking.status}</span>
                </div>

                <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  <div><dt className="text-[#7b8d93]">Phone</dt><dd className="mt-1 font-semibold text-[#13292e]">{booking.phone}</dd></div>
                  <div><dt className="text-[#7b8d93]">Pickup</dt><dd className="mt-1 font-semibold text-[#13292e]">{booking.pickup}</dd></div>
                  <div><dt className="text-[#7b8d93]">Drop-off</dt><dd className="mt-1 font-semibold text-[#13292e]">{booking.dropoff}</dd></div>
                  <div><dt className="text-[#7b8d93]">Date / time</dt><dd className="mt-1 font-semibold text-[#13292e]">{booking.date} · {booking.time}</dd></div>
                  <div><dt className="text-[#7b8d93]">Passengers / luggage</dt><dd className="mt-1 font-semibold text-[#13292e]">{booking.passengers} / {booking.luggage}</dd></div>
                  {booking.notes && <div><dt className="text-[#7b8d93]">Notes</dt><dd className="mt-1 font-semibold text-[#13292e]">{booking.notes}</dd></div>}
                </dl>

                <div className="mt-5 flex flex-wrap gap-2">
                  <a href={`tel:${booking.phone}`} className="inline-flex items-center gap-2 rounded-full bg-[#185b78] px-4 py-2.5 text-xs font-bold text-white"><Phone className="h-4 w-4" /> Call customer</a>
                  <button type="button" onClick={() => updateStatus(booking.id, "Called")} className="inline-flex items-center gap-2 rounded-full border border-[#185b78]/20 px-4 py-2.5 text-xs font-bold text-[#185b78]"><Clock3 className="h-4 w-4" /> Mark called</button>
                  <button type="button" onClick={() => updateStatus(booking.id, "Confirmed")} className="inline-flex items-center gap-2 rounded-full border border-[#1f8a5b]/20 px-4 py-2.5 text-xs font-bold text-[#1f8a5b]"><CheckCircle2 className="h-4 w-4" /> Confirm</button>
                  <button type="button" onClick={() => remove(booking.id)} className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2.5 text-xs font-bold text-red-600"><Trash2 className="h-4 w-4" /> Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
