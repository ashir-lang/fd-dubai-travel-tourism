/**
 * BookingVoucher — compact, single-page PDF voucher for LIMOVIA TOURISM.
 * Download = generates a standalone HTML page printed in a hidden iframe → 1 page A4.
 * Share = WhatsApp / Email / native share sheet.
 */
import { useRef, useState } from "react";
import { ArrowLeft, Download, Mail, MessageCircle, Share2, Loader2 } from "lucide-react";
import type { BookingRecord } from "@/lib/booking-types";
import { bookingStatusLabel } from "@/lib/booking-types";

interface Props {
  booking: BookingRecord;
  onClose: () => void;
}

/* ── helpers ── */
function fmtDate(d: string) {
  try {
    return new Date(d).toLocaleDateString("en-AE", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  } catch { return d; }
}
function fmtTime(t: string) {
  if (!t) return "";
  const [h = 0, m = 0] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}
function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/* ── WhatsApp / email share text ── */
function shareText(b: BookingRecord) {
  return [
    `🚗 *LIMOVIA TOURISM — Booking Voucher*`,
    `📋 ID: ${b.id}  🔑 PIN: ${b.trackingCode}`,
    `✅ Status: ${bookingStatusLabel(b.status)}`,
    `🚘 ${b.car} · ${b.service}`,
    `📅 ${fmtDate(b.date)} · ${fmtTime(b.time)}`,
    `📍 ${b.pickup}`,
    `🏁 ${b.dropoff}`,
    `👤 ${b.fullName} · ${b.phone}`,
    b.flight ? `✈️ Flight: ${b.flight}` : "",
    b.adminNote ? `📝 ${b.adminNote}` : "",
    `📞 +971 54 524 3668 · limovia.ae`,
  ].filter(Boolean).join("\n");
}

/* ── Standalone HTML for the hidden-iframe PDF trick ── */
function buildPdfHtml(b: BookingRecord, logoDataUrl: string) {
  const isApproved = b.status === "Confirmed";
  const statusBg = isApproved ? "#1f8a5b" : b.status === "Cancelled" ? "#b91c1c" : "#b88424";
  const statusLabel = bookingStatusLabel(b.status).toUpperCase();

  const row = (label: string, value: string) =>
    `<tr><td class="lbl">${esc(label)}</td><td class="val">${esc(value)}</td></tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>LIMOVIA Voucher ${esc(b.id)}</title>
<style>
  @page { size: A4 portrait; margin: 8mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: Arial, Helvetica, sans-serif;
    font-size: 10px;
    color: #13292e;
    background: #fff;
    /* Scale entire page to guarantee single-page fit */
    transform-origin: top left;
  }
  .wrap {
    width: 100%;
    border: 1px solid #c8d8de;
    border-radius: 8px;
    overflow: hidden;
  }
  /* Header */
  .hdr { background:#13292e; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; }
  .hdr-left { display:flex; align-items:center; gap:10px; }
  .logo { width:36px; height:36px; object-fit:contain; }
  .brand-name { font-size:14px; font-weight:800; letter-spacing:3px; color:#d7b66a; }
  .brand-sub  { font-size:7px;  letter-spacing:3px; color:#7ec8d8; font-weight:700; }
  .brand-info { font-size:7px;  color:rgba(255,255,255,.5); margin-top:1px; }
  .hdr-right { text-align:right; }
  .voucher-label { font-size:7px; letter-spacing:2px; text-transform:uppercase; color:#d7b66a; font-weight:700; }
  .issued { font-size:7px; color:rgba(255,255,255,.45); }
  .booking-id { font-family:monospace; font-size:13px; font-weight:800; color:#fff; margin-top:3px; }
  .status-pill {
    display:inline-block; margin-top:4px; padding:2px 8px; border-radius:999px;
    font-size:7px; font-weight:800; letter-spacing:1.5px; text-transform:uppercase;
    background:${statusBg}; color:#fff;
  }
  /* Gold strip */
  .gold { height:2px; background:linear-gradient(90deg,#d7b66a,#f1d485,#d7b66a); }
  /* Status banner */
  .banner { background:${statusBg}; padding:7px; text-align:center; color:#fff; }
  .banner-label { font-size:10px; font-weight:800; letter-spacing:2px; text-transform:uppercase; }
  /* Body */
  .body { padding:10px 14px; }
  /* 4-col date row */
  .date-row { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-bottom:10px; }
  .date-cell { border-bottom:2px solid #e3ecf0; padding-bottom:5px; }
  .cell-lbl { font-size:7px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:#7b9099; margin-bottom:2px; }
  .cell-val  { font-size:10px; font-weight:700; color:#13292e; }
  /* Section */
  .section { background:#f4f8fa; border-radius:7px; padding:8px 10px; margin-bottom:8px; }
  .section-title { font-size:7px; font-weight:800; letter-spacing:2px; text-transform:uppercase; color:#7b9099; margin-bottom:6px; }
  /* Journey grid */
  .journey-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px; }
  /* 4-col grid */
  .grid4 { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-bottom:8px; }
  .grid4-cell { background:#f9fbfc; border:1px solid #e3ecf0; border-radius:5px; padding:6px 8px; }
  /* 2-col grid */
  .grid2 { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px; }
  .green-cell { background:#dff3e7; border-radius:5px; padding:8px 10px; }
  .green-title { font-size:7px; font-weight:800; letter-spacing:1.5px; text-transform:uppercase; color:#1f8a5b; margin-bottom:4px; }
  .blue-cell  { background:#edf4f5; border-radius:5px; padding:8px 10px; }
  .blue-title { font-size:7px; font-weight:800; letter-spacing:1.5px; text-transform:uppercase; color:#185b78; margin-bottom:4px; }
  /* Billing */
  .billing { display:grid; grid-template-columns:1fr auto; gap:8px; align-items:stretch; margin-bottom:8px; }
  .bill-left { border:1px solid #e3ecf0; border-radius:7px; padding:8px 10px; }
  .bill-title { font-size:7px; font-weight:800; letter-spacing:2px; text-transform:uppercase; color:#7b9099; margin-bottom:6px; }
  .bill-row   { display:flex; justify-content:space-between; padding:2px 0; border-bottom:1px solid #f0f4f6; }
  .bill-row-lbl { font-size:8px; font-weight:600; color:#7b9099; text-transform:uppercase; letter-spacing:.5px; }
  .bill-row-val { font-size:8px; font-weight:700; color:#13292e; }
  .bill-right { background:#13292e; border-radius:7px; padding:10px 14px; display:flex; flex-direction:column; align-items:center; justify-content:center; min-width:130px; text-align:center; }
  .total-lbl  { font-size:7px; letter-spacing:2px; text-transform:uppercase; color:#d7b66a; font-weight:700; margin-bottom:4px; }
  .total-val  { font-size:16px; font-weight:800; color:#fff; }
  .total-sub  { font-size:7px; color:rgba(255,255,255,.45); margin-top:2px; }
  /* Detail table */
  table { width:100%; border-collapse:collapse; border:1px solid #e3ecf0; border-radius:5px; margin-bottom:8px; overflow:hidden; }
  table td { padding:4px 8px; border-bottom:1px solid #edf2f4; font-size:9px; vertical-align:top; }
  td.lbl { color:#7b9099; font-weight:700; text-transform:uppercase; letter-spacing:.5px; width:120px; white-space:nowrap; }
  td.val { color:#13292e; font-weight:600; }
  /* T&C */
  .tc { background:#f4f8fa; border-radius:5px; padding:7px 9px; margin-bottom:8px; }
  .tc-title { font-size:7px; font-weight:800; letter-spacing:1.5px; text-transform:uppercase; color:#13292e; margin-bottom:4px; }
  .tc-grid { display:grid; grid-template-columns:1fr 1fr; gap:3px 16px; }
  .tc-item { font-size:7.5px; color:#68777b; line-height:1.5; }
  /* Footer */
  .footer { background:#13292e; border-radius:5px; padding:7px 10px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:4px; }
  .footer-contact { font-size:7.5px; color:rgba(255,255,255,.65); }
  .footer-gold { color:#d7b66a; font-weight:700; }
  .footer-id { font-family:monospace; font-size:7px; color:rgba(255,255,255,.35); }
</style>
</head>
<body>
<div class="wrap">
  <!-- Header -->
  <div class="hdr">
    <div class="hdr-left">
      <img class="logo" src="${logoDataUrl}" alt="LIMOVIA">
      <div>
        <div class="brand-name">LIMOVIA</div>
        <div class="brand-sub">TOURISM</div>
        <div class="brand-info">Dubai &amp; Abu Dhabi · +971 54 524 3668</div>
      </div>
    </div>
    <div class="hdr-right">
      <div class="voucher-label">Booking Voucher</div>
      <div class="issued">Issued ${new Date().toLocaleDateString("en-AE", { day: "numeric", month: "short", year: "numeric" })}</div>
      <div class="booking-id">${esc(b.id)}</div>
      <div class="status-pill">${esc(statusLabel)}</div>
    </div>
  </div>
  <div class="gold"></div>

  <!-- Banner -->
  <div class="banner"><span class="banner-label">${esc(statusLabel)}</span></div>

  <!-- Body -->
  <div class="body">
    <!-- Date row -->
    <div class="date-row">
      ${[["PICKUP DATE", fmtDate(b.date)], ["PICKUP TIME", fmtTime(b.time)], ["TIME ZONE", "GST (UTC+4)"], ["BOOKING REF", b.id]]
        .map(([l, v]) => `<div class="date-cell"><div class="cell-lbl">${esc(l ?? "")}</div><div class="cell-val">${esc(v ?? "")}</div></div>`).join("")}
    </div>

    <!-- Journey -->
    <div class="section">
      <div class="section-title">JOURNEY</div>
      <div class="journey-grid">
        <div><div class="cell-lbl">PICKUP</div><div class="cell-val">${esc(b.pickup)}</div></div>
        <div><div class="cell-lbl">DESTINATION</div><div class="cell-val">${esc(b.dropoff)}</div></div>
        <div style="text-align:right"><div class="cell-lbl">VEHICLE</div><div class="cell-val" style="color:#185b78">${esc(b.car)}</div><div style="font-size:8px;color:#53666d">${esc(b.category)}</div></div>
      </div>
    </div>

    <!-- Travel details -->
    <div class="grid4">
      ${[["SERVICE", b.service], ["FLIGHT", b.flight || "—"], ["LUGGAGE", `${b.luggage} pcs`], ["PASSENGERS", `${b.passengers} pax`]]
        .map(([l, v]) => `<div class="grid4-cell"><div class="cell-lbl">${esc(l ?? "")}</div><div class="cell-val">${esc(v ?? "")}</div></div>`).join("")}
    </div>

    <!-- Passenger details as table -->
    <table>
      <tr><td class="lbl">PASSENGER</td><td class="val">${esc(b.fullName)}</td><td class="lbl">MOBILE</td><td class="val">${esc(b.phone)}</td></tr>
      <tr><td class="lbl">EMAIL</td><td class="val">${esc(b.email)}</td><td class="lbl">LANGUAGE</td><td class="val">${esc(b.language)}</td></tr>
      ${b.chauffeurInfo ? `<tr><td class="lbl">CHAUFFEUR</td><td class="val" colspan="3">${esc(b.chauffeurInfo)}</td></tr>` : ""}
      ${b.adminNote    ? `<tr><td class="lbl">NOTE</td><td class="val" colspan="3">${esc(b.adminNote)}</td></tr>` : ""}
      ${b.notes        ? `<tr><td class="lbl">REQUEST</td><td class="val" colspan="3">${esc(b.notes)}</td></tr>` : ""}
    </table>

    <!-- Meet & Greet + note -->
    <div class="grid2">
      <div class="green-cell">
        <div class="green-title">MEET &amp; GREET</div>
        <div style="font-size:9px;font-weight:600;color:#13292e">${b.chauffeurInfo ? esc(`Chauffeur: ${b.chauffeurInfo}`) : esc(`Name on board: ${b.fullName}`)}</div>
      </div>
      <div class="blue-cell">
        <div class="blue-title">${b.adminNote ? "NOTE FROM LIMOVIA" : "CUSTOMER REQUEST"}</div>
        <div style="font-size:9px;font-weight:600;color:#13292e">${esc(b.adminNote || b.notes || "No special requests")}</div>
      </div>
    </div>

    <!-- Billing -->
    <div class="billing">
      <div class="bill-left">
        <div class="bill-title">BILLING SUMMARY</div>
        ${[["BILLING NAME", b.fullName], ["CURRENCY", "AED · UAE Dirham"], ["PAYMENT", "Cash / Bank Transfer"], ["STATUS", isApproved ? "Confirmed" : "Pending"]]
          .map(([l, v]) => `<div class="bill-row"><span class="bill-row-lbl">${esc(l ?? "")}</span><span class="bill-row-val">${esc(v ?? "")}</span></div>`).join("")}
      </div>
      <div class="bill-right">
        <div class="total-lbl">BOOKING TOTAL</div>
        <div class="total-val">As Quoted</div>
        <div class="total-sub">Chauffeur included</div>
      </div>
    </div>

    <!-- T&C -->
    <div class="tc">
      <div class="tc-title">BEFORE YOUR JOURNEY — CHARGES &amp; CANCELLATIONS</div>
      <div class="tc-grid">
        <div class="tc-item">✓ Be ready at pickup time with this voucher on your phone.</div>
        <div class="tc-item">✓ Chauffeur meets you at arrivals with a name board.</div>
        <div class="tc-item">✓ Free waiting 10 min after flight lands. Extra time is charged.</div>
        <div class="tc-item">✓ Flight change? Contact support to review your booking.</div>
        <div class="tc-item">✓ Rescheduling is pending until LIMOVIA confirms new time.</div>
        <div class="tc-item">✓ Cancel 24h+ before: 100% refund. Within 24h: 0%.</div>
      </div>
    </div>

    <!-- Footer -->
    <div class="footer">
      <div class="footer-contact"><span class="footer-gold">SUPPORT</span> &nbsp;+971 54 524 3668 · malik1919danish@gmail.com</div>
      <div class="footer-id">LIMOVIA TOURISM · ${esc(b.id)} · PIN ${esc(b.trackingCode)} · Page 1 of 1</div>
    </div>
  </div>
</div>
<script>
  // Auto-print on load, then close
  window.addEventListener("load", function() { window.print(); });
  window.addEventListener("afterprint", function() { window.close(); });
</script>
</body>
</html>`;
}

/* ── Fetch logo as data URL so it works in isolated print window ── */
async function logoToDataUrl(): Promise<string> {
  try {
    const res = await fetch("/limovia-logo-transparent.png");
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    });
  } catch {
    return "";
  }
}

/* ═══════════════════════════════════════════════════════════════
   Component
═══════════════════════════════════════════════════════════════ */
export function BookingVoucher({ booking, onClose }: Props) {
  const isApproved = booking.status === "Confirmed";
  const [downloading, setDownloading] = useState(false);

  const statusBg = isApproved ? "#1f8a5b" : booking.status === "Cancelled" ? "#b91c1c" : "#b88424";

  /* ── PDF download via hidden popup window ── */
  const handleDownload = async () => {
    setDownloading(true);
    try {
      const logoUrl = await logoToDataUrl();
      const html = buildPdfHtml(booking, logoUrl);
      const win = window.open("", "_blank", "width=900,height=700,scrollbars=yes");
      if (!win) {
        // Popup blocked — fallback to blob URL
        const blob = new Blob([html], { type: "text/html;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `LIMOVIA-Voucher-${booking.id}.html`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        win.document.open();
        win.document.write(html);
        win.document.close();
      }
    } finally {
      setDownloading(false);
    }
  };

  /* ── WhatsApp ── */
  const handleWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText(booking))}`, "_blank", "noopener,noreferrer");
  };

  /* ── Email ── */
  const handleEmail = () => {
    const subject = `LIMOVIA Booking Voucher — ${booking.id}`;
    const body = shareText(booking).replace(/\*/g, "");
    window.open(`mailto:${encodeURIComponent(booking.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  /* ── Native share / clipboard ── */
  const handleShare = async () => {
    const text = shareText(booking);
    if (navigator.share) {
      await navigator.share({ title: `LIMOVIA Booking ${booking.id}`, text }).catch(() => null);
    } else {
      await navigator.clipboard.writeText(text).catch(() => null);
      alert("Booking details copied — paste into any chat or email.");
    }
  };

  /* ══════════ RENDER ══════════ */
  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-[#0d1f17] overflow-hidden">

      {/* ── TOP BAR ── */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#13292e] px-3 py-2.5 sm:px-5">
        {/* Back */}
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-bold text-white hover:border-[#d7b66a] hover:text-[#d7b66a]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Admin
        </button>

        <span className="hidden text-xs font-bold text-[#d7b66a] sm:block">{booking.id}</span>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={downloading}
            className="inline-flex items-center gap-1 rounded-full bg-[#185b78] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#2a91ad] disabled:opacity-60"
          >
            {downloading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Download className="h-3 w-3" />}
            <span className="hidden xs:inline">Download PDF</span>
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="inline-flex items-center gap-1 rounded-full bg-[#1f8a5b] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#19724b]"
          >
            <MessageCircle className="h-3 w-3" />
            <span className="hidden xs:inline">WhatsApp</span>
          </button>
          <button
            type="button"
            onClick={handleEmail}
            className="inline-flex items-center gap-1 rounded-full border border-[#d7b66a]/40 bg-[#d7b66a]/10 px-3 py-1.5 text-xs font-bold text-[#d7b66a] hover:bg-[#d7b66a]/20"
          >
            <Mail className="h-3 w-3" />
            <span className="hidden xs:inline">Email</span>
          </button>
          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-xs font-bold text-white hover:border-white/50"
          >
            <Share2 className="h-3 w-3" />
            <span className="hidden xs:inline">Share</span>
          </button>
        </div>
      </div>

      {/* ── SCROLLABLE VOUCHER PREVIEW ── */}
      <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">
        <div className="mx-auto w-full max-w-2xl">

          {/* Paper card */}
          <div className="overflow-hidden rounded-xl border border-[#c8d8de] bg-white shadow-2xl">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#13292e] px-4 py-3 sm:px-5 sm:py-4">
              <div className="flex items-center gap-3">
                <img src="/limovia-logo-transparent.png" alt="LIMOVIA" className="h-8 w-8 object-contain sm:h-10 sm:w-10" />
                <div>
                  <div className="text-sm font-extrabold tracking-[3px] text-[#d7b66a]">LIMOVIA</div>
                  <div className="text-[8px] font-bold tracking-[3px] text-[#7ec8d8]">TOURISM</div>
                  <div className="text-[9px] text-white/50">Dubai &amp; Abu Dhabi · +971 54 524 3668</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[8px] font-bold tracking-[2px] uppercase text-[#d7b66a]">Booking Voucher</div>
                <div className="text-[9px] text-white/45">Issued {new Date().toLocaleDateString("en-AE", { day: "numeric", month: "short", year: "numeric" })}</div>
                <div className="mt-1 font-mono text-sm font-bold text-white">{booking.id}</div>
                <span
                  className="mt-1 inline-block rounded-full px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-[1.5px] text-white"
                  style={{ background: statusBg }}
                >
                  {bookingStatusLabel(booking.status)}
                </span>
              </div>
            </div>

            {/* Gold strip */}
            <div className="h-[3px]" style={{ background: "linear-gradient(90deg,#d7b66a,#f1d485,#d7b66a)" }} />

            {/* Status banner */}
            <div className="py-2 text-center text-xs font-extrabold uppercase tracking-[2px] text-white" style={{ background: statusBg }}>
              {bookingStatusLabel(booking.status)}
            </div>

            {/* Body */}
            <div className="space-y-3 p-3 sm:p-4">

              {/* Date row — 2×2 on mobile, 4-col on sm+ */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[["PICKUP DATE", fmtDate(booking.date)], ["PICKUP TIME", fmtTime(booking.time)], ["TIME ZONE", "GST (UTC+4)"], ["BOOKING REF", booking.id]].map(([l, v]) => (
                  <div key={l} className="border-b-2 border-[#e3ecf0] pb-1.5">
                    <div className="text-[8px] font-bold uppercase tracking-[1.5px] text-[#7b9099]">{l}</div>
                    <div className="mt-0.5 text-[11px] font-bold text-[#13292e]">{v}</div>
                  </div>
                ))}
              </div>

              {/* Journey */}
              <div className="rounded-lg bg-[#f4f8fa] p-3">
                <div className="mb-2 text-[8px] font-bold uppercase tracking-[2px] text-[#7b9099]">JOURNEY</div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <div>
                    <div className="text-[8px] font-bold uppercase tracking-[1.5px] text-[#7b9099]">PICKUP</div>
                    <div className="mt-0.5 text-[11px] font-bold text-[#13292e] leading-tight">{booking.pickup}</div>
                  </div>
                  <div>
                    <div className="text-[8px] font-bold uppercase tracking-[1.5px] text-[#7b9099]">DESTINATION</div>
                    <div className="mt-0.5 text-[11px] font-bold text-[#13292e] leading-tight">{booking.dropoff}</div>
                  </div>
                  <div className="sm:text-right">
                    <div className="text-[8px] font-bold uppercase tracking-[1.5px] text-[#7b9099]">VEHICLE</div>
                    <div className="mt-0.5 text-[11px] font-bold text-[#185b78]">{booking.car}</div>
                    <div className="text-[9px] text-[#53666d]">{booking.category}</div>
                  </div>
                </div>
              </div>

              {/* Travel details — 2×2 on mobile, 4-col sm+ */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[["SERVICE", booking.service], ["FLIGHT", booking.flight || "—"], ["LUGGAGE", `${booking.luggage} pcs`], ["PAX", `${booking.passengers} adult${booking.passengers !== 1 ? "s" : ""}`]].map(([l, v]) => (
                  <div key={l} className="rounded-lg border border-[#e3ecf0] bg-[#f9fbfc] p-2">
                    <div className="text-[8px] font-bold uppercase tracking-[1.5px] text-[#7b9099]">{l}</div>
                    <div className="mt-0.5 text-[11px] font-bold text-[#13292e]">{v}</div>
                  </div>
                ))}
              </div>

              {/* Passenger */}
              <div className="rounded-lg bg-[#f4f8fa] p-3">
                <div className="mb-2 text-[8px] font-bold uppercase tracking-[2px] text-[#7b9099]">PASSENGER &amp; CONTACT</div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-4">
                  {[["PASSENGER", booking.fullName], ["MOBILE", booking.phone], ["EMAIL", booking.email], ["LANGUAGE", booking.language]].map(([l, v]) => (
                    <div key={l}>
                      <div className="text-[8px] font-bold uppercase tracking-[1.2px] text-[#7b9099]">{l}</div>
                      <div className="mt-0.5 break-all text-[10px] font-semibold text-[#13292e]">{v}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Meet & Greet + Note */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-lg bg-[#dff3e7] p-2.5">
                  <div className="mb-1 text-[8px] font-bold uppercase tracking-[1.5px] text-[#1f8a5b]">MEET &amp; GREET</div>
                  <div className="text-[10px] font-semibold text-[#13292e]">
                    {booking.chauffeurInfo ? `Chauffeur: ${booking.chauffeurInfo}` : `Name on board: ${booking.fullName}`}
                  </div>
                </div>
                <div className="rounded-lg bg-[#edf4f5] p-2.5">
                  <div className="mb-1 text-[8px] font-bold uppercase tracking-[1.5px] text-[#185b78]">
                    {booking.adminNote ? "NOTE FROM LIMOVIA" : "CUSTOMER REQUEST"}
                  </div>
                  <div className="text-[10px] font-semibold text-[#13292e]">
                    {booking.adminNote || booking.notes || "No special requests"}
                  </div>
                </div>
              </div>

              {/* Billing */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
                <div className="rounded-lg border border-[#e3ecf0] p-3">
                  <div className="mb-2 text-[8px] font-bold uppercase tracking-[2px] text-[#7b9099]">BILLING SUMMARY</div>
                  {[["BILLING NAME", booking.fullName], ["CURRENCY", "AED · UAE Dirham"], ["PAYMENT", "Cash / Bank Transfer"], ["STATUS", isApproved ? "Confirmed" : "Pending"]].map(([l, v]) => (
                    <div key={l} className="flex items-center justify-between border-b border-[#f0f4f6] py-1">
                      <span className="text-[8px] font-bold uppercase text-[#7b9099]">{l}</span>
                      <span className="text-[9px] font-bold text-[#13292e]">{v}</span>
                    </div>
                  ))}
                </div>
                <div className="flex min-w-[120px] flex-col items-center justify-center rounded-lg bg-[#13292e] p-3 text-center sm:min-w-[140px]">
                  <div className="text-[8px] font-bold uppercase tracking-[2px] text-[#d7b66a]">BOOKING TOTAL</div>
                  <div className="mt-1 text-lg font-extrabold text-white">As Quoted</div>
                  <div className="text-[8px] text-white/40">Chauffeur incl.</div>
                </div>
              </div>

              {/* T&C */}
              <div className="rounded-lg bg-[#f4f8fa] p-2.5">
                <div className="mb-1.5 text-[8px] font-bold uppercase tracking-[1.5px] text-[#13292e]">BEFORE YOUR JOURNEY</div>
                <div className="grid grid-cols-1 gap-x-4 gap-y-0.5 sm:grid-cols-2">
                  {["Be ready at pickup time with this voucher on your phone.",
                    "Chauffeur meets you at arrivals with a name board.",
                    "Free waiting 10 min after flight lands.",
                    "Flight change? Contact support immediately.",
                    "Rescheduling pending until LIMOVIA confirms new time.",
                    "Cancel 24h+ before: 100% refund. Within 24h: 0%."].map((t) => (
                    <div key={t} className="text-[9px] leading-[1.5] text-[#68777b]">✓ {t}</div>
                  ))}
                </div>
              </div>

              {/* Footer strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#13292e] px-3 py-2">
                <div className="text-[9px] text-white/60">
                  <span className="font-bold text-[#d7b66a]">SUPPORT</span> &nbsp;+971 54 524 3668 · malik1919danish@gmail.com
                </div>
                <div className="font-mono text-[8px] text-white/30">{booking.id} · PIN {booking.trackingCode}</div>
              </div>
            </div>
          </div>

          {/* Bottom action bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pb-6">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-full border border-[#d7b66a]/30 bg-[#13292e] px-4 py-2 text-xs font-bold text-[#d7b66a] hover:bg-[#1e3a42]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Admin Portal
            </button>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleWhatsApp}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1f8a5b] px-3 py-2 text-xs font-bold text-white hover:bg-[#19724b]">
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
              </button>
              <button type="button" onClick={handleEmail}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#185b78]/30 bg-white px-3 py-2 text-xs font-bold text-[#185b78] hover:border-[#185b78]">
                <Mail className="h-3.5 w-3.5" /> Email Client
              </button>
              <button type="button" onClick={() => void handleDownload()} disabled={downloading}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#185b78] px-3 py-2 text-xs font-bold text-white hover:bg-[#2a91ad] disabled:opacity-60">
                {downloading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                Download PDF
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
