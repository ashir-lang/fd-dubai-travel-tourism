import "@tanstack/react-start/server-only";
import type { BookingEmailLog, BookingRecord, StoredAdminSettings } from "@/lib/booking-types";
import { bookingStatusLabel, normalizeEmailList } from "@/lib/booking-types";
import { SITE_URL } from "@/lib/seo";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function resolveNotificationEmails(settings: StoredAdminSettings): string[] {
  const hardcoded = ["malik1919danish@gmail.com", "ashirimran215@gmail.com"];
  const envEmails = (process.env["ADMIN_NOTIFICATION_EMAILS"] ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return normalizeEmailList([...hardcoded, ...settings.notificationEmails, ...envEmails]);
}

export function resolveWebhookUrl(settings: StoredAdminSettings): string {
  return process.env["EMAIL_WEBHOOK_URL"]?.trim() || settings.emailWebhookUrl?.trim() || "";
}

export function buildBookingEmailContent(opts: {
  booking: BookingRecord;
  kind: BookingEmailLog["kind"];
  customMessage?: string;
  includeTrackingLink?: boolean;
}) {
  const { booking, kind, customMessage, includeTrackingLink = true } = opts;
  const trackUrl = `${SITE_URL}/track?id=${encodeURIComponent(booking.id)}&code=${encodeURIComponent(booking.trackingCode)}`;
  const statusText = bookingStatusLabel(booking.status);

  /* ── Subject line ── */
  const subject =
    kind === "approved"
      ? `✅ Booking Confirmed — ${booking.id} | LIMOVIA TOURISM`
      : kind === "cancelled"
        ? `❌ Booking Cancelled — ${booking.id} | LIMOVIA TOURISM`
        : kind === "status_update"
          ? `🔄 Booking Rescheduled — ${booking.id} | LIMOVIA TOURISM`
          : kind === "new_booking"
            ? `📋 New Booking Request — ${booking.id} | LIMOVIA TOURISM`
            : `📄 Booking Details — ${booking.id} | LIMOVIA TOURISM`;

  /* ── Status banner colours ── */
  const statusBg =
    kind === "approved" ? "#1f8a5b"
    : kind === "cancelled" ? "#b91c1c"
    : kind === "status_update" ? "#b88424"
    : "#185b78";

  const statusIcon =
    kind === "approved" ? "✅"
    : kind === "cancelled" ? "❌"
    : kind === "status_update" ? "🔄"
    : "📋";

  const statusLabel =
    kind === "approved" ? "BOOKING CONFIRMED"
    : kind === "cancelled" ? "BOOKING CANCELLED"
    : kind === "status_update" ? "BOOKING RESCHEDULED"
    : kind === "new_booking" ? "NEW BOOKING REQUEST"
    : "BOOKING DETAILS";

  /* ── Intro paragraph (plain) ── */
  const intro =
    customMessage?.trim() ||
    (kind === "approved"
      ? `Great news, ${booking.fullName}! Your chauffeur booking has been reviewed and confirmed by LIMOVIA TOURISM. Your driver will be ready at the agreed pickup time. Please keep your Booking ID and Tracking PIN handy.`
      : kind === "cancelled"
        ? `Hello ${booking.fullName}, we're writing to let you know that your booking (${booking.id}) has been cancelled. We apologise for any inconvenience. Please contact us on WhatsApp or by phone if you'd like to rebook or have any questions.`
        : kind === "status_update"
          ? `Hello ${booking.fullName}, your booking (${booking.id}) has been rescheduled. Our team will confirm the new pickup time shortly. ${booking.adminNote ? booking.adminNote : "Please check the updated details below."}`
          : kind === "new_booking"
            ? `A new chauffeur booking request has been submitted through the LIMOVIA website. Please review and approve or action it in the admin portal.`
            : `Here are the full details for your LIMOVIA TOURISM booking ${booking.id}.`);

  /* ── Detail rows ── */
  const rows: Array<[string, string]> = [
    ["Booking ID", booking.id],
    ["Tracking PIN", booking.trackingCode],
    ["Status", statusText],
    ["Vehicle", `${booking.car} (${booking.category})`],
    ["Service", booking.service],
    ["Pickup", booking.pickup],
    ["Drop-off", booking.dropoff],
    ["Date & Time", `${booking.date} · ${booking.time}`],
    ["Passengers / Luggage", `${booking.passengers} pax / ${booking.luggage} bags`],
  ];
  if (booking.flight) rows.push(["Flight Number", booking.flight]);
  if (booking.chauffeurInfo) rows.push(["Chauffeur / Plate", booking.chauffeurInfo]);
  if (booking.adminNote) rows.push(["Note from LIMOVIA", booking.adminNote]);
  if (booking.notes) rows.push(["Your Request", booking.notes]);
  rows.push(["Customer", booking.fullName]);
  rows.push(["Phone / WhatsApp", booking.phone]);
  rows.push(["Email", booking.email]);

  /* ── Plain-text version ── */
  const textLines = [
    `LIMOVIA TOURISM — ${statusLabel}`,
    "─".repeat(48),
    "",
    intro,
    "",
    ...rows.map(([label, val]) => `${label.padEnd(22)}: ${val}`),
    ...(includeTrackingLink ? ["", `Track your booking: ${trackUrl}`] : []),
    "",
    "─".repeat(48),
    "LIMOVIA TOURISM · Dubai & Abu Dhabi",
    "Phone / WhatsApp: +971 54 524 3668",
    "Email: malik1919danish@gmail.com",
  ];

  /* ── HTML version ── */
  const htmlRows = rows
    .map(
      ([label, val]) =>
        `<tr>
          <td style="padding:9px 14px;border-bottom:1px solid #edf2f4;color:#5c6f75;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;width:170px;white-space:nowrap;">${escapeHtml(label)}</td>
          <td style="padding:9px 14px;border-bottom:1px solid #edf2f4;color:#13292e;font-size:14px;font-weight:600;">${escapeHtml(val)}</td>
        </tr>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f4f5;font-family:Arial,Helvetica,sans-serif;">
<div style="max-width:620px;margin:32px auto;padding:0 16px 48px;">

  <!-- Header -->
  <div style="background:#13292e;border-radius:14px 14px 0 0;padding:22px 28px;display:flex;align-items:center;gap:16px;">
    <div style="flex:1;">
      <div style="font-size:10px;letter-spacing:3.5px;text-transform:uppercase;color:#d7b66a;font-weight:800;">LIMOVIA TOURISM</div>
      <div style="font-size:11px;color:rgba(255,255,255,.45);margin-top:2px;">Dubai &amp; Abu Dhabi · Luxury Chauffeur</div>
    </div>
    <div style="font-family:monospace;font-size:13px;font-weight:800;color:rgba(255,255,255,.7);">${escapeHtml(booking.id)}</div>
  </div>

  <!-- Gold strip -->
  <div style="height:3px;background:linear-gradient(90deg,#d7b66a,#f1d485,#d7b66a);"></div>

  <!-- Status banner -->
  <div style="background:${statusBg};padding:18px 28px;text-align:center;">
    <div style="font-size:28px;line-height:1;">${statusIcon}</div>
    <div style="margin-top:8px;font-size:14px;font-weight:800;letter-spacing:2.5px;text-transform:uppercase;color:#fff;">${statusLabel}</div>
  </div>

  <!-- Body -->
  <div style="background:#ffffff;border:1px solid #dce7eb;border-top:none;border-radius:0 0 14px 14px;padding:28px;">

    <!-- Intro -->
    <p style="margin:0 0 22px;font-size:15px;line-height:1.65;color:#274046;">${escapeHtml(intro)}</p>

    <!-- Detail table -->
    <table style="width:100%;border-collapse:collapse;border:1px solid #e6eef1;border-radius:10px;overflow:hidden;font-size:13px;">
      <tr style="background:#f4f8fa;">
        <td colspan="2" style="padding:10px 14px;font-size:10px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#7b9099;">BOOKING DETAILS</td>
      </tr>
      ${htmlRows}
    </table>

    ${includeTrackingLink ? `
    <!-- CTA -->
    <div style="margin-top:28px;text-align:center;">
      <a href="${escapeHtml(trackUrl)}"
         style="display:inline-block;background:#185b78;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:999px;font-size:13px;font-weight:800;letter-spacing:.5px;">
        Track Booking Live →
      </a>
    </div>` : ""}

    ${kind === "approved" ? `
    <!-- Approved extra info -->
    <div style="margin-top:22px;background:#dff3e7;border-radius:10px;padding:16px 18px;">
      <div style="font-size:10px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#1f8a5b;margin-bottom:8px;">WHAT HAPPENS NEXT</div>
      <ul style="margin:0;padding-left:18px;font-size:13px;color:#274046;line-height:1.9;">
        <li>Your chauffeur will meet you at pickup with a name board.</li>
        <li>Free waiting: 10 minutes after flight lands for airport pickups.</li>
        <li>Keep your Booking ID <strong>${escapeHtml(booking.id)}</strong> and PIN <strong>${escapeHtml(booking.trackingCode)}</strong> handy.</li>
        <li>Contact us any time: <strong>+971 54 524 3668</strong></li>
      </ul>
    </div>` : ""}

    ${kind === "cancelled" ? `
    <!-- Cancelled rebook nudge -->
    <div style="margin-top:22px;background:#fef2f2;border-radius:10px;padding:16px 18px;border:1px solid #fecaca;">
      <div style="font-size:13px;color:#7f1d1d;">
        Need to rebook? Contact us on <strong>WhatsApp</strong> at <strong>+971 54 524 3668</strong> and we'll arrange a new booking for you right away.
      </div>
    </div>` : ""}

    ${kind === "status_update" ? `
    <!-- Rescheduled info -->
    <div style="margin-top:22px;background:#fbf4e4;border-radius:10px;padding:16px 18px;border:1px solid #f6d860;">
      <div style="font-size:13px;color:#7a5a14;">
        Your new pickup time will be confirmed by our team shortly. If you have any questions, contact us on <strong>WhatsApp: +971 54 524 3668</strong>.
      </div>
    </div>` : ""}

  </div>

  <!-- Footer -->
  <div style="margin-top:16px;text-align:center;font-size:11px;color:#9aabb0;line-height:1.8;">
    LIMOVIA TOURISM · Luxury Chauffeur Service · Dubai &amp; Abu Dhabi<br>
    +971 54 524 3668 · malik1919danish@gmail.com<br>
    <span style="font-family:monospace;font-size:10px;opacity:.6;">${escapeHtml(booking.id)} · PIN ${escapeHtml(booking.trackingCode)}</span>
  </div>

</div>
</body>
</html>`.trim();

  return { subject, text: textLines.join("\n"), html };
}

export async function dispatchFreeEmail(opts: {
  recipients: string[];
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
  booking?: BookingRecord;
  settings: StoredAdminSettings;
}): Promise<{ ok: boolean; provider: string; detail: string }> {
  const to = normalizeEmailList(opts.recipients);
  if (to.length === 0) {
    return { ok: false, provider: "none", detail: "No valid recipient email addresses configured." };
  }

  // 1. Free Unlimited Google Apps Script / Custom Email Webhook
  const webhookUrl = resolveWebhookUrl(opts.settings);
  if (webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send_email",
          to,
          subject: opts.subject,
          text: opts.text,
          html: opts.html,
          replyTo: opts.replyTo,
          bookingId: opts.booking?.id,
        }),
      });
      if (response.ok) {
        return {
          ok: true,
          provider: "apps-script-webhook",
          detail: `Sent to ${to.length} recipient(s) via free email webhook.`,
        };
      }
      return {
        ok: false,
        provider: "apps-script-webhook",
        detail: `Email webhook returned HTTP ${response.status}`,
      };
    } catch (err) {
      return {
        ok: false,
        provider: "apps-script-webhook",
        detail: err instanceof Error ? err.message : "Email webhook request failed",
      };
    }
  }

  // 2. Optional Brevo free HTTP API (300 emails/day free)
  const brevoKey = process.env["BREVO_API_KEY"]?.trim();
  const brevoFrom = process.env["BREVO_FROM_EMAIL"]?.trim() || to[0]!;
  if (brevoKey) {
    try {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": brevoKey,
        },
        body: JSON.stringify({
          sender: { name: "LIMOVIA TOURISM", email: brevoFrom },
          to: to.map((email) => ({ email })),
          ...(opts.replyTo ? { replyTo: { email: opts.replyTo } } : {}),
          subject: opts.subject,
          htmlContent: opts.html,
          textContent: opts.text,
        }),
      });
      if (response.ok) {
        return { ok: true, provider: "brevo", detail: `Sent to ${to.length} recipient(s) via Brevo.` };
      }
      return { ok: false, provider: "brevo", detail: `Brevo returned HTTP ${response.status}` };
    } catch (err) {
      return {
        ok: false,
        provider: "brevo",
        detail: err instanceof Error ? err.message : "Brevo request failed",
      };
    }
  }

  // 3. Optional Resend API if configured
  const resendKey = process.env["RESEND_API_KEY"]?.trim();
  const resendFrom = process.env["RESEND_FROM_EMAIL"]?.trim() || "LIMOVIA TOURISM <onboarding@resend.dev>";
  if (resendKey) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: resendFrom,
          to,
          reply_to: opts.replyTo,
          subject: opts.subject,
          html: opts.html,
          text: opts.text,
        }),
      });
      if (response.ok) {
        return { ok: true, provider: "resend", detail: `Sent to ${to.length} recipient(s) via Resend.` };
      }
      return { ok: false, provider: "resend", detail: `Resend returned HTTP ${response.status}` };
    } catch (err) {
      return {
        ok: false,
        provider: "resend",
        detail: err instanceof Error ? err.message : "Resend request failed",
      };
    }
  }

  // 3. Free Unlimited FormSubmit.co Relay (unlimited submissions, CC supports multiple emails)
  const [primary, ...ccList] = to;
  try {
    const payload: Record<string, unknown> = {
      _subject: opts.subject,
      _template: "table",
      _captcha: "false",
      ...(ccList.length > 0 ? { _cc: ccList.join(",") } : {}),
      ...(opts.replyTo ? { _replyto: opts.replyTo } : {}),
      message: opts.text,
      ...(opts.booking
        ? {
            bookingId: opts.booking.id,
            status: bookingStatusLabel(opts.booking.status),
            customer: opts.booking.fullName,
            customerEmail: opts.booking.email,
            phone: opts.booking.phone,
            car: opts.booking.car,
            service: opts.booking.service,
            pickup: opts.booking.pickup,
            dropoff: opts.booking.dropoff,
            date: opts.booking.date,
            time: opts.booking.time,
            passengers: opts.booking.passengers,
            luggage: opts.booking.luggage,
          }
        : {}),
    };

    const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(primary!)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: SITE_URL,
        Referer: `${SITE_URL}/`,
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
    if (response.ok && (data.success === "true" || data.success === true)) {
      return {
        ok: true,
        provider: "formsubmit",
        detail: `Sent to ${to.length} recipient(s) via FormSubmit.co.`,
      };
    }
    return {
      ok: false,
      provider: "formsubmit",
      detail:
        data.message ||
        `FormSubmit HTTP ${response.status} (Check inbox to activate FormSubmit or connect free Google Apps Script webhook)`,
    };
  } catch (err) {
    return {
      ok: false,
      provider: "formsubmit",
      detail: err instanceof Error ? err.message : "FormSubmit request failed",
    };
  }
}

export const GOOGLE_APPS_SCRIPT_TEMPLATE = `function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var recipients = Array.isArray(data.to) ? data.to.join(",") : String(data.to || "");
  if (!recipients) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: "No recipients" }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  MailApp.sendEmail({
    to: recipients,
    subject: data.subject || "LIMOVIA Booking Notification",
    body: data.text || "",
    htmlBody: data.html || undefined,
    replyTo: data.replyTo || undefined
  });
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}`;
