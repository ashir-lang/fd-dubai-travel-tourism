/**
 * BookingVoucher — printable/downloadable LIMOVIA TOURISM booking confirmation.
 * Features: Back to admin, Download (print-to-PDF), Share via WhatsApp/email/clipboard.
 */
import { useRef } from "react";
import { ArrowLeft, Download, Mail, MessageCircle, Printer, Share2 } from "lucide-react";
import type { BookingRecord } from "@/lib/booking-types";
import { bookingStatusLabel } from "@/lib/booking-types";
import { BOOKING_WHATSAPP } from "@/lib/booking";

interface Props {
  booking: BookingRecord;
  onClose: () => void;
}

function fmt(date: string) {
  try {
    return new Date(date).toLocaleDateString("en-AE", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return date;
  }
}

function fmtTime(t: string) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const ampm = (h ?? 0) >= 12 ? "PM" : "AM";
  const h12 = (h ?? 0) % 12 || 12;
  return `${h12}:${String(m ?? 0).padStart(2, "0")} ${ampm}`;
}

function buildShareText(booking: BookingRecord) {
  return [
    `🚗 *LIMOVIA TOURISM — Booking Voucher*`,
    ``,
    `📋 *Booking ID:* ${booking.id}`,
    `🔑 *Tracking PIN:* ${booking.trackingCode}`,
    `✅ *Status:* ${bookingStatusLabel(booking.status)}`,
    ``,
    `🚘 *Vehicle:* ${booking.car} (${booking.category})`,
    `🛎️ *Service:* ${booking.service}`,
    ``,
    `📅 *Date:* ${fmt(booking.date)}`,
    `🕐 *Time:* ${fmtTime(booking.time)} (GST)`,
    ``,
    `📍 *Pickup:* ${booking.pickup}`,
    `🏁 *Drop-off:* ${booking.dropoff}`,
    ``,
    `👤 *Passenger:* ${booking.fullName}`,
    `📞 *Phone:* ${booking.phone}`,
    booking.flight ? `✈️ *Flight:* ${booking.flight}` : "",
    booking.adminNote ? `📝 *Note:* ${booking.adminNote}` : "",
    ``,
    `📞 Support: +971 54 524 3668`,
    `🌐 limovia.ae`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function BookingVoucher({ booking, onClose }: Props) {
  const voucherRef = useRef<HTMLDivElement>(null);
  const isApproved = booking.status === "Confirmed";

  /* ── Download: open print dialog which lets browser "Save as PDF" ── */
  const handleDownload = () => {
    window.print();
  };

  /* ── Share via native share sheet (mobile) or fallback ── */
  const handleShare = async () => {
    const text = buildShareText(booking);
    if (navigator.share) {
      await navigator
        .share({ title: `LIMOVIA Booking ${booking.id}`, text })
        .catch(() => null);
    } else {
      await navigator.clipboard.writeText(text).catch(() => null);
      alert("Booking details copied to clipboard — paste into any chat or email.");
    }
  };

  /* ── Share via WhatsApp directly ── */
  const handleWhatsApp = () => {
    const text = buildShareText(booking);
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  /* ── Share via Email (mailto) ── */
  const handleEmail = () => {
    const subject = `LIMOVIA Booking Voucher — ${booking.id}`;
    const body = buildShareText(booking).replace(/\*/g, "");
    const href = `mailto:${encodeURIComponent(booking.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(href);
  };

  return (
    <>
      {/* Full-page backdrop */}
      <div className="fixed inset-0 z-[200] bg-[#0a1510]/80 backdrop-blur-sm" aria-hidden="true" />

      {/* Scroll container */}
      <div className="fixed inset-0 z-[201] overflow-y-auto">

        {/* ── TOP TOOLBAR ── */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-white/10 bg-[#13292e] px-4 py-3 print:hidden">
          {/* Back button */}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-white transition hover:border-[#d7b66a] hover:text-[#d7b66a]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Admin Portal
          </button>

          <span className="hidden text-sm font-bold text-[#d7b66a] sm:block">
            Booking Voucher — {booking.id}
          </span>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            {/* Download / Print PDF */}
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#185b78] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#2a91ad] sm:px-4"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Download PDF</span>
            </button>

            {/* Share via WhatsApp */}
            <button
              type="button"
              onClick={handleWhatsApp}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1f8a5b] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#19724b] sm:px-4"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>

            {/* Share via Email */}
            <button
              type="button"
              onClick={handleEmail}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#d7b66a]/50 bg-[#d7b66a]/10 px-3 py-2 text-xs font-bold text-[#d7b66a] transition hover:bg-[#d7b66a]/20 sm:px-4"
            >
              <Mail className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Email Client</span>
            </button>

            {/* Native share / clipboard */}
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-2 text-xs font-bold text-white transition hover:border-white/50 sm:px-4"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Share</span>
            </button>

            {/* Print */}
            <button
              type="button"
              onClick={handleDownload}
              className="hidden items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-white transition hover:border-white/50 lg:inline-flex"
            >
              <Printer className="h-3.5 w-3.5" /> Print
            </button>
          </div>
        </div>

        {/* ── VOUCHER PAPER ── */}
        <div className="flex justify-center px-4 py-8">
          <div
            ref={voucherRef}
            id="limovia-voucher"
            className="w-full max-w-[720px] print:max-w-none"
            style={{ fontFamily: "Arial, sans-serif" }}
          >
            <div
              style={{
                background: "#fff",
                border: "1px solid #d0dde2",
                borderRadius: "12px",
                overflow: "hidden",
                boxShadow: "0 8px 32px rgba(19,41,46,.18)",
              }}
            >
              {/* ── HEADER ── */}
              <div
                style={{
                  background: "#13292e",
                  padding: "20px 28px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "16px",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <img
                    src="/limovia-logo-transparent.png"
                    alt="LIMOVIA TOURISM"
                    style={{ width: "52px", height: "52px", objectFit: "contain" }}
                  />
                  <div>
                    <div style={{ fontSize: "18px", fontWeight: 800, letterSpacing: "3px", color: "#d7b66a", lineHeight: 1.1 }}>
                      LIMOVIA
                    </div>
                    <div style={{ fontSize: "10px", letterSpacing: "3.5px", color: "#7ec8d8", fontWeight: 700 }}>
                      TOURISM
                    </div>
                    <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.55)", marginTop: "3px" }}>
                      Dubai &amp; Abu Dhabi · +971 54 524 3668
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "10px", letterSpacing: "2.5px", color: "#d7b66a", fontWeight: 700, textTransform: "uppercase" }}>
                    Booking Voucher
                  </div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.55)", marginTop: "3px" }}>
                    Issued {new Date().toLocaleDateString("en-AE", { day: "numeric", month: "short", year: "numeric" })}
                  </div>
                  <div style={{ marginTop: "6px", fontFamily: "monospace", fontSize: "16px", fontWeight: 800, color: "#fff" }}>
                    {booking.id}
                  </div>
                  <div
                    style={{
                      display: "inline-block",
                      marginTop: "5px",
                      padding: "3px 10px",
                      borderRadius: "999px",
                      fontSize: "10px",
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "1.5px",
                      background: isApproved ? "#1f8a5b" : booking.status === "Cancelled" ? "#b91c1c" : "#b88424",
                      color: "#fff",
                    }}
                  >
                    {bookingStatusLabel(booking.status)}
                  </div>
                </div>
              </div>

              {/* Gold strip */}
              <div style={{ height: "3px", background: "linear-gradient(90deg,#d7b66a,#f1d485,#d7b66a)" }} />

              {/* ── BODY ── */}
              <div style={{ padding: "24px 28px" }}>

                {/* Date / time row */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "12px", marginBottom: "20px" }}>
                  {[
                    ["PICKUP DATE", fmt(booking.date)],
                    ["PICKUP TIME", fmtTime(booking.time)],
                    ["TIME ZONE", "GST (UTC+4)"],
                    ["BOOKING REFERENCE", booking.id],
                  ].map(([label, value]) => (
                    <div key={label} style={{ borderBottom: "2px solid #e3ecf0", paddingBottom: "8px" }}>
                      <div style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "1.8px", color: "#7b9099", textTransform: "uppercase", marginBottom: "4px" }}>{label}</div>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "#13292e" }}>{value}</div>
                    </div>
                  ))}
                </div>

                {/* Journey */}
                <div style={{ background: "#f4f8fa", borderRadius: "10px", padding: "16px 18px", marginBottom: "16px" }}>
                  <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "2px", color: "#7b9099", textTransform: "uppercase", marginBottom: "12px" }}>JOURNEY</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "14px", alignItems: "start" }}>
                    <div>
                      <div style={{ fontSize: "9px", fontWeight: 700, color: "#7b9099", letterSpacing: "1.6px", textTransform: "uppercase", marginBottom: "4px" }}>PICKUP</div>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "#13292e", lineHeight: 1.4 }}>{booking.pickup}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: "9px", fontWeight: 700, color: "#7b9099", letterSpacing: "1.6px", textTransform: "uppercase", marginBottom: "4px" }}>DESTINATION</div>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "#13292e", lineHeight: 1.4 }}>{booking.dropoff}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: "9px", fontWeight: 700, color: "#7b9099", letterSpacing: "1.6px", textTransform: "uppercase", marginBottom: "4px" }}>VEHICLE</div>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "#185b78" }}>{booking.car}</div>
                      <div style={{ fontSize: "11px", color: "#53666d", marginTop: "2px" }}>{booking.category}</div>
                    </div>
                  </div>
                </div>

                {/* Travel details */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "10px", marginBottom: "16px" }}>
                  {[
                    ["SERVICE", booking.service],
                    ["FLIGHT NUMBER", booking.flight || "—"],
                    ["LUGGAGE", `${booking.luggage} pieces`],
                    ["PASSENGERS", `${booking.passengers} adult${booking.passengers !== 1 ? "s" : ""}`],
                  ].map(([label, value]) => (
                    <div key={label} style={{ background: "#f9fbfc", border: "1px solid #e3ecf0", borderRadius: "8px", padding: "10px 12px" }}>
                      <div style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "1.6px", color: "#7b9099", textTransform: "uppercase", marginBottom: "4px" }}>{label}</div>
                      <div style={{ fontSize: "12px", fontWeight: 700, color: "#13292e" }}>{value}</div>
                    </div>
                  ))}
                </div>

                {/* Passenger & Contact */}
                <div style={{ background: "#f4f8fa", borderRadius: "10px", padding: "16px 18px", marginBottom: "16px" }}>
                  <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "2px", color: "#7b9099", textTransform: "uppercase", marginBottom: "12px" }}>PASSENGER &amp; CONTACT</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "12px" }}>
                    {[
                      ["LEAD PASSENGER", booking.fullName],
                      ["PASSENGERS", `${booking.passengers} adult${booking.passengers !== 1 ? "s" : ""}`],
                      ["EMAIL", booking.email],
                      ["MOBILE", booking.phone],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <div style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "1.6px", color: "#7b9099", textTransform: "uppercase", marginBottom: "4px" }}>{label}</div>
                        <div style={{ fontSize: "12px", fontWeight: 600, color: "#13292e", wordBreak: "break-all" }}>{value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Meet & Greet / notes */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
                  <div style={{ background: "#dff3e7", borderRadius: "8px", padding: "12px 14px" }}>
                    <div style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "1.6px", color: "#1f8a5b", textTransform: "uppercase", marginBottom: "6px" }}>MEET &amp; GREET</div>
                    <div style={{ fontSize: "12px", fontWeight: 600, color: "#13292e" }}>
                      {booking.chauffeurInfo
                        ? `Chauffeur: ${booking.chauffeurInfo}`
                        : `Name on board: ${booking.fullName}`}
                    </div>
                  </div>
                  <div style={{ background: "#edf4f5", borderRadius: "8px", padding: "12px 14px" }}>
                    <div style={{ fontSize: "9px", fontWeight: 700, letterSpacing: "1.6px", color: "#185b78", textTransform: "uppercase", marginBottom: "6px" }}>
                      {booking.adminNote ? "NOTE FROM LIMOVIA" : "CUSTOMER REQUEST"}
                    </div>
                    <div style={{ fontSize: "12px", fontWeight: 600, color: "#13292e" }}>
                      {booking.adminNote || booking.notes || "No special requests"}
                    </div>
                  </div>
                </div>

                {/* Billing summary */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "12px", alignItems: "stretch", marginBottom: "20px" }}>
                  <div style={{ border: "1px solid #e3ecf0", borderRadius: "10px", padding: "14px 16px" }}>
                    <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "2px", color: "#7b9099", textTransform: "uppercase", marginBottom: "12px" }}>BILLING SUMMARY</div>
                    {[
                      ["BILLING NAME", booking.fullName],
                      ["CURRENCY", "AED · UAE Dirham"],
                      ["PAYMENT METHOD", "Cash / Card"],
                      ["PAYMENT STATUS", isApproved ? "Confirmed" : "Pending"],
                    ].map(([label, value]) => (
                      <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderBottom: "1px solid #f0f4f6" }}>
                        <span style={{ fontSize: "10px", fontWeight: 600, color: "#7b9099", textTransform: "uppercase", letterSpacing: "1px" }}>{label}</span>
                        <span style={{ fontSize: "11px", fontWeight: 700, color: "#13292e" }}>{value}</span>
                      </div>
                    ))}
                  </div>
                  <div
                    style={{
                      background: "#13292e",
                      borderRadius: "10px",
                      padding: "18px 22px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      minWidth: "180px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: "10px", letterSpacing: "2px", color: "#d7b66a", fontWeight: 700, textTransform: "uppercase", marginBottom: "8px" }}>BOOKING TOTAL</div>
                    <div style={{ fontSize: "22px", fontWeight: 800, color: "#fff" }}>As Quoted</div>
                    <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.5)", marginTop: "4px" }}>Chauffeur included</div>
                  </div>
                </div>

                {/* T&C */}
                <div style={{ background: "#f4f8fa", borderRadius: "8px", padding: "14px 16px", marginBottom: "16px", fontSize: "10px", color: "#68777b", lineHeight: "1.7" }}>
                  <div style={{ fontWeight: 700, color: "#13292e", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "1.5px", fontSize: "9px" }}>
                    BEFORE YOUR JOURNEY — CHARGES AND CANCELLATIONS
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 24px" }}>
                    <div>✓ Be ready at the confirmed pickup time shown above, with this voucher on your phone.</div>
                    <div>✓ Your chauffeur meets you at the arrivals hall with a name board.</div>
                    <div>✓ Free waiting 60 minutes after your flight lands. Waiting after that is charged.</div>
                    <div>✓ If your flight or plans change, contact Support so the team can review your booking.</div>
                    <div>✓ Rescheduling moves your pickup arrival; the booking is pending until the LIMOVIA team confirms the new time.</div>
                    <div>✓ Cancel more than 24 hours before pickup: 100% refund outcome. Within 24 hours: 0%.</div>
                  </div>
                </div>

                {/* Footer */}
                <div
                  style={{
                    background: "#13292e",
                    borderRadius: "8px",
                    padding: "12px 18px",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                  }}
                >
                  <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.65)" }}>
                    <span style={{ color: "#d7b66a", fontWeight: 700, marginRight: "6px" }}>SUPPORT</span>
                    <strong style={{ color: "#fff" }}>+971 54 524 3668</strong>
                    &nbsp;·&nbsp;
                    <span style={{ color: "#7ec8d8" }}>malik1919danish@gmail.com</span>
                  </div>
                  <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", fontFamily: "monospace" }}>
                    LIMOVIA TOURISM · {booking.id} · PIN {booking.trackingCode} · Page 1 of 1
                  </div>
                </div>
              </div>
            </div>

            {/* ── BOTTOM ACTION BAR (visible on screen, hidden when printing) ── */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-full border border-[#d7b66a]/40 bg-[#13292e] px-5 py-3 text-sm font-bold text-[#d7b66a] transition hover:bg-[#1e3a42]"
              >
                <ArrowLeft className="h-4 w-4" /> Back to Admin Portal
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleWhatsApp}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1f8a5b] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#19724b]"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Send via WhatsApp
                </button>
                <button
                  type="button"
                  onClick={handleEmail}
                  className="inline-flex items-center gap-2 rounded-full border border-[#185b78]/30 bg-white px-4 py-2.5 text-xs font-bold text-[#185b78] transition hover:border-[#185b78]"
                >
                  <Mail className="h-3.5 w-3.5" /> Send via Email
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-2 rounded-full bg-[#185b78] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#2a91ad]"
                >
                  <Download className="h-3.5 w-3.5" /> Download PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print styles — only the voucher, no toolbars */}
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #limovia-voucher, #limovia-voucher * { visibility: visible !important; }
          #limovia-voucher {
            position: fixed !important;
            top: 0 !important; left: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </>
  );
}
