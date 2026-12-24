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

  const heading =
    kind === "approved"
      ? `Booking Approved — ${booking.id}`
      : kind === "cancelled"
        ? `Booking Cancelled — ${booking.id}`
        : kind === "status_update"
          ? `Booking Status Update (${statusText}) — ${booking.id}`
          : kind === "new_booking"
            ? `New Booking Request — ${booking.id}`
            : `LIMOVIA Booking Details — ${booking.id}`;

  const intro =
    customMessage?.trim() ||
    (kind === "approved"
      ? `Great news ${booking.fullName}! Your chauffeur booking (${booking.id}) has been approved and confirmed by LIMOVIA TOURISM.`
      : kind === "cancelled"
        ? `Hello ${booking.fullName}, your booking (${booking.id}) status has been updated to Cancelled. We apologise for any inconvenience. Please contact us to rebook or for any questions.`
        : kind === "status_update"
          ? `Hello ${booking.fullName}, your LIMOVIA TOURISM booking (${booking.id}) status has been updated to: ${statusText}.${booking.adminNote ? `\n\n${booking.adminNote}` : ""}`
          : kind === "new_booking"
            ? `A new chauffeur booking request has been submitted through the website.`
            : `Here are the details for LIMOVIA TOURISM booking ${booking.id}.`);

  const rows: Array<[string, string]> = [
    ["Booking ID", booking.id],
    ["Tracking PIN", booking.trackingCode],
    ["Status", statusText],
    ["Customer", booking.fullName],
    ["Email", booking.email],
    ["Phone / WhatsApp", booking.phone],
    ["Vehicle", `${booking.car} (${booking.category})`],
    ["Service", booking.service],
    ["Pickup", booking.pickup],
    ["Drop-off", booking.dropoff],
    ["Date & Time", `${booking.date} · ${booking.time}`],
    ["Passengers / Luggage", `${booking.passengers} passengers / ${booking.luggage} bags`],
  ];
  if (booking.flight) rows.push(["Flight", booking.flight]);
  if (booking.notes) rows.push(["Customer Notes", booking.notes]);
  if (booking.chauffeurInfo) rows.push(["Chauffeur / Dispatch", booking.chauffeurInfo]);
  if (booking.adminNote) rows.push(["Confirmation Note", booking.adminNote]);

  const textLines = [
    heading,
    "",
    intro,
    "",
    ...rows.map(([label, val]) => `${label}: ${val}`),
    ...(includeTrackingLink ? ["", `Track booking online: ${trackUrl}`] : []),
    "",
    "LIMOVIA TOURISM · Dubai & Abu Dhabi · +971 54 524 3668",
  ];

  const htmlRows = rows
    .map(
      ([label, val]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #e6eef1;color:#5c6f75;font-size:13px;font-weight:600;width:160px;">${escapeHtml(label)}</td><td style="padding:8px 12px;border-bottom:1px solid #e6eef1;color:#13292e;font-size:14px;">${escapeHtml(val)}</td></tr>`,
    )
    .join("");

  const html = `
  <div style="font-family:Arial,sans-serif;background:#f4f7f8;padding:24px;color:#13292e;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dce7eb;">
      <div style="background:#13292e;padding:20px 24px;color:#ffffff;">
        <div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#d7b66a;font-weight:700;">LIMOVIA TOURISM</div>
        <h2 style="margin:6px 0 0;font-size:20px;font-weight:700;">${escapeHtml(heading)}</h2>
      </div>
      <div style="padding:24px;">
        <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#274046;">${escapeHtml(intro)}</p>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e6eef1;border-radius:8px;">
          ${htmlRows}
        </table>
        ${
          includeTrackingLink
            ? `<div style="margin-top:22px;text-align:center;">
                <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background:#185b78;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:999px;font-size:13px;font-weight:700;">Track Booking Live</a>
               </div>`
            : ""
        }
      </div>
      <div style="background:#f7f6f2;padding:14px 24px;font-size:12px;color:#68777b;text-align:center;">
        LIMOVIA TOURISM · Luxury Chauffeur Service Dubai & Abu Dhabi · +971 54 524 3668
      </div>
    </div>
  </div>`.trim();

  return {
    subject: heading,
    text: textLines.join("\n"),
    html,
  };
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
