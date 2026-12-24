import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  type BookingEmailLog,
  type BookingRecord,
  type InquiryRecord,
  type PublicAdminSettings,
  createBookingInputSchema,
  createInquiryInputSchema,
  maskSecretUrl,
  normalizeEmailList,
  normalizePhoneDigits,
  replyInquiryInputSchema,
  sendBookingEmailInputSchema,
  toPublicTrackedBooking,
  trackBookingInputSchema,
  updateAdminSettingsInputSchema,
  updateBookingInputSchema,
} from "@/lib/booking-types";
import { bookingStatusLabel } from "@/lib/booking-types";

function generateBookingId(): string {
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  let suffix = "";
  for (let i = 0; i < bytes.length; i += 1) {
    suffix += alphabet[bytes[i]! % alphabet.length]!;
  }
  return `LM-${yy}${mm}-${suffix}`;
}

function generateTrackingCode(): string {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  let code = "";
  for (let i = 0; i < bytes.length; i += 1) {
    code += alphabet[bytes[i]! % alphabet.length]!;
  }
  return code;
}

function toPublicSettings(
  settings: Awaited<ReturnType<(typeof import("./db.server"))["getAdminSettings"]>>,
): PublicAdminSettings {
  const envWebhook = Boolean(process.env["EMAIL_WEBHOOK_URL"]?.trim());
  return {
    notificationEmails: settings.notificationEmails,
    hasEmailWebhookUrl: Boolean(settings.emailWebhookUrl || envWebhook),
    emailWebhookUrlMasked: settings.emailWebhookUrl
      ? maskSecretUrl(settings.emailWebhookUrl)
      : envWebhook
        ? "Configured via EMAIL_WEBHOOK_URL secret"
        : "",
    envEmailWebhookConfigured: envWebhook,
    notifyOnNewBooking: settings.notifyOnNewBooking,
    notifyCustomerOnApproval: settings.notifyCustomerOnApproval,
    notifyAdminsOnApproval: settings.notifyAdminsOnApproval,
    updatedAt: settings.updatedAt,
  };
}

export const createServerBooking = createServerFn({ method: "POST" })
  .validator((value: unknown) => createBookingInputSchema.parse(value))
  .handler(async ({ data }) => {
    const [{ getAdminSettings, insertBooking, updateBooking }, mailer] = await Promise.all([
      import("./db.server"),
      import("./mailer.server"),
    ]);

    const now = new Date().toISOString();
    const booking: BookingRecord = {
      id: generateBookingId(),
      trackingCode: generateTrackingCode(),
      createdAt: now,
      updatedAt: now,
      status: "New",
      car: data.car,
      carSlug: data.carSlug || undefined,
      category: data.category,
      service: data.service,
      pickup: data.pickup,
      dropoff: data.dropoff,
      date: data.date,
      time: data.time,
      passengers: data.passengers,
      luggage: data.luggage,
      flight: data.flight || "",
      fullName: data.fullName,
      email: data.email.toLowerCase(),
      phone: data.phone,
      notes: data.notes || "",
      language: data.language || "EN",
      source: data.source || "website",
      emailLogs: [],
    };

    await insertBooking(booking);

    const settings = await getAdminSettings();
    const adminEmails = mailer.resolveNotificationEmails(settings);
    const logs: BookingEmailLog[] = [];

    if (settings.notifyOnNewBooking && adminEmails.length > 0) {
      const content = mailer.buildBookingEmailContent({ booking, kind: "new_booking" });
      const result = await mailer.dispatchFreeEmail({
        recipients: adminEmails,
        subject: content.subject,
        text: content.text,
        html: content.html,
        replyTo: booking.email,
        booking,
        settings,
      });
      logs.push({
        id: `mail-${Date.now()}-admin`,
        sentAt: new Date().toISOString(),
        to: adminEmails,
        subject: content.subject,
        kind: "new_booking",
        provider: result.provider,
        status: result.ok ? "sent" : "failed",
        detail: result.detail,
      });
    }

    // Send customer receipt automatically when direct email provider (Apps Script / Brevo / Resend) is configured
    if (
      mailer.resolveWebhookUrl(settings) ||
      process.env["BREVO_API_KEY"]?.trim() ||
      process.env["RESEND_API_KEY"]?.trim()
    ) {
      const receipt = mailer.buildBookingEmailContent({
        booking,
        kind: "manual",
        customMessage: `Thank you ${booking.fullName}! Your booking request (${booking.id}) has been received and is pending approval. Use Booking ID ${booking.id} and Tracking PIN ${booking.trackingCode} to check live status anytime.`,
      });
      const customerRes = await mailer.dispatchFreeEmail({
        recipients: [booking.email],
        subject: `LIMOVIA Booking Received — ${booking.id}`,
        text: receipt.text,
        html: receipt.html,
        booking,
        settings,
      });
      logs.push({
        id: `mail-${Date.now()}-customer`,
        sentAt: new Date().toISOString(),
        to: [booking.email],
        subject: `LIMOVIA Booking Received — ${booking.id}`,
        kind: "new_booking",
        provider: customerRes.provider,
        status: customerRes.ok ? "sent" : "failed",
        detail: customerRes.detail,
      });
    }

    if (logs.length > 0) {
      await updateBooking(booking.id, (existing) => ({
        ...existing,
        emailLogs: [...logs, ...(existing.emailLogs ?? [])].slice(0, 25),
      }));
    }

    return {
      ok: true,
      id: booking.id,
      trackingCode: booking.trackingCode,
      status: booking.status,
      createdAt: booking.createdAt,
      emailNotified: logs.some((l) => l.status === "sent"),
    };
  });

export const trackCustomerBooking = createServerFn({ method: "POST" })
  .validator((value: unknown) => trackBookingInputSchema.parse(value))
  .handler(async ({ data }) => {
    const [{ getBookingById }, { timingSafeEqualText }] = await Promise.all([
      import("./db.server"),
      import("./auth.server"),
    ]);

    const booking = await getBookingById(data.bookingId);
    if (!booking) {
      return {
        found: false as const,
        message: "No matching booking found. Verify your Booking ID and Email, Phone, or Tracking PIN.",
      };
    }

    const verifier = data.verifier.trim();
    const verifierLower = verifier.toLowerCase();
    const verifierUpper = verifier.toUpperCase();
    const verifierDigits = normalizePhoneDigits(verifier);
    const storedDigits = normalizePhoneDigits(booking.phone);

    const [matchesCode, matchesEmail] = await Promise.all([
      timingSafeEqualText(verifierUpper, booking.trackingCode.toUpperCase()),
      timingSafeEqualText(verifierLower, booking.email.toLowerCase()),
    ]);

    let matchesPhone = false;
    if (verifierDigits.length >= 7 && storedDigits.length >= 7) {
      matchesPhone =
        storedDigits === verifierDigits ||
        storedDigits.endsWith(verifierDigits) ||
        verifierDigits.endsWith(storedDigits);
    }

    if (!matchesCode && !matchesEmail && !matchesPhone) {
      return {
        found: false as const,
        message: "No matching booking found. Verify your Booking ID and Email, Phone, or Tracking PIN.",
      };
    }

    return {
      found: true as const,
      booking: toPublicTrackedBooking(booking),
    };
  });

export const getAdminPortalState = createServerFn({ method: "GET" }).handler(async () => {
  const [auth, db, mailer] = await Promise.all([
    import("./auth.server"),
    import("./db.server"),
    import("./mailer.server"),
  ]);

  const authInfo = await auth.getAdminAuthInfo();
  const database = db.getDatabaseInfo();

  if (!authInfo.authenticated) {
    return {
      authenticated: false as const,
      setupRequired: authInfo.setupRequired,
      authSource: authInfo.authSource,
      database,
    };
  }

  const [bookings, inquiries, settings] = await Promise.all([
    db.listBookings(),
    db.listInquiries(),
    db.getAdminSettings(),
  ]);

  return {
    authenticated: true as const,
    setupRequired: false,
    authSource: authInfo.authSource,
    database,
    bookings,
    inquiries,
    settings: toPublicSettings(settings),
    appsScriptTemplate: mailer.GOOGLE_APPS_SCRIPT_TEMPLATE,
  };
});

export const setupAdminPassword = createServerFn({ method: "POST" })
  .validator((value: unknown) =>
    z
      .object({
        password: z.string().min(8, "Use at least 8 characters").max(128),
      })
      .parse(value),
  )
  .handler(async ({ data }) => {
    const { setupInitialAdminPassword } = await import("./auth.server");
    await setupInitialAdminPassword(data.password);
    return { ok: true };
  });

export const loginAdmin = createServerFn({ method: "POST" })
  .validator((value: unknown) =>
    z
      .object({
        password: z.string().min(1).max(128),
      })
      .parse(value),
  )
  .handler(async ({ data }) => {
    const auth = await import("./auth.server");
    const rate = auth.checkLoginRateLimit();
    if (!rate.allowed) {
      return {
        authenticated: false,
        error: `Too many failed attempts. Try again in ${Math.ceil(rate.retryAfterSec / 60)} minute(s).`,
      };
    }

    try {
      const ok = await auth.verifyAdminCredentials(data.password);
      if (!ok) {
        auth.recordFailedLogin();
        return {
          authenticated: false,
          error: "Incorrect admin password.",
        };
      }

      auth.clearLoginFailures();
      await auth.issueAdminSessionCookie();
      return { authenticated: true, error: null };
    } catch (err) {
      return {
        authenticated: false,
        error: err instanceof Error ? err.message : "Sign-in failed.",
      };
    }
  });

export const logoutAdmin = createServerFn({ method: "POST" }).handler(async () => {
  const { clearAdminSessionCookie } = await import("./auth.server");
  clearAdminSessionCookie();
  return { ok: true };
});

export const updateServerBooking = createServerFn({ method: "POST" })
  .validator((value: unknown) => updateBookingInputSchema.parse(value))
  .handler(async ({ data }) => {
    const [auth, db, mailer] = await Promise.all([
      import("./auth.server"),
      import("./db.server"),
      import("./mailer.server"),
    ]);

    await auth.requireAdminSession();
    const now = new Date().toISOString();

    const updated = await db.updateBooking(data.id, (existing) => ({
      ...existing,
      status: data.status,
      updatedAt: now,
      approvedAt: data.status === "Confirmed" ? existing.approvedAt || now : existing.approvedAt,
      adminNote: data.adminNote !== undefined ? data.adminNote : existing.adminNote,
      chauffeurInfo: data.chauffeurInfo !== undefined ? data.chauffeurInfo : existing.chauffeurInfo,
    }));

    if (!updated) {
      throw new Error("Booking not found.");
    }

    const settings = await db.getAdminSettings();
    const newLogs: BookingEmailLog[] = [];

    if (data.sendNotificationEmail && (data.status === "Confirmed" || data.status === "Cancelled" || data.status === "Rescheduled")) {
      const kind: BookingEmailLog["kind"] = data.status === "Confirmed" ? "approved" : data.status === "Cancelled" ? "cancelled" : "status_update";
      const content = mailer.buildBookingEmailContent({ booking: updated, kind });

      // Always send to customer — no toggle gate
      if (updated.email) {
        const res = await mailer.dispatchFreeEmail({
          recipients: [updated.email],
          subject: content.subject,
          text: content.text,
          html: content.html,
          booking: updated,
          settings,
        });
        newLogs.push({
          id: `mail-${Date.now()}-cust`,
          sentAt: new Date().toISOString(),
          to: [updated.email],
          subject: content.subject,
          kind,
          provider: res.provider,
          status: res.ok ? "sent" : "failed",
          detail: res.detail,
        });
      }

      // Notify admin team on every status change (Confirmed / Cancelled / Rescheduled)
      const adminEmails = mailer.resolveNotificationEmails(settings);
      if (settings.notifyAdminsOnApproval && adminEmails.length > 0) {
        const teamMsg =
          data.status === "Confirmed"
            ? `Booking ${updated.id} for ${updated.fullName} has been APPROVED. Customer email sent.`
            : data.status === "Cancelled"
              ? `Booking ${updated.id} for ${updated.fullName} has been CANCELLED. Customer notified.`
              : `Booking ${updated.id} for ${updated.fullName} has been RESCHEDULED. Customer notified.`;
        const teamContent = mailer.buildBookingEmailContent({
          booking: updated,
          kind,
          customMessage: teamMsg,
        });
        const res = await mailer.dispatchFreeEmail({
          recipients: adminEmails,
          subject: teamContent.subject,
          text: teamContent.text,
          html: teamContent.html,
          replyTo: updated.email,
          booking: updated,
          settings,
        });
        newLogs.push({
          id: `mail-${Date.now()}-team`,
          sentAt: new Date().toISOString(),
          to: adminEmails,
          subject: teamContent.subject,
          kind,
          provider: res.provider,
          status: res.ok ? "sent" : "failed",
          detail: res.detail,
        });
      }
    }

    let finalBooking = updated;
    if (newLogs.length > 0) {
      finalBooking =
        (await db.updateBooking(updated.id, (existing) => ({
          ...existing,
          emailLogs: [...newLogs, ...(existing.emailLogs ?? [])].slice(0, 25),
        }))) ?? updated;
    }

    return { ok: true, booking: finalBooking, emailLogs: newLogs };
  });

export const deleteServerBooking = createServerFn({ method: "POST" })
  .validator((value: unknown) =>
    z
      .object({
        id: z.string().trim().min(4).max(40),
      })
      .parse(value),
  )
  .handler(async ({ data }) => {
    const [auth, db] = await Promise.all([import("./auth.server"), import("./db.server")]);
    await auth.requireAdminSession();
    const deleted = await db.deleteBooking(data.id);
    return { ok: deleted };
  });

export const createServerInquiry = createServerFn({ method: "POST" })
  .validator((value: unknown) => createInquiryInputSchema.parse(value))
  .handler(async ({ data }) => {
    const db = await import("./db.server");
    const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
    const bytes = crypto.getRandomValues(new Uint8Array(4));
    let suffix = "";
    for (let i = 0; i < bytes.length; i += 1) {
      suffix += alphabet[bytes[i]! % alphabet.length]!;
    }
    const inquiry: InquiryRecord = {
      id: `INQ-${suffix}`,
      createdAt: new Date().toISOString(),
      status: "New",
      name: data.name,
      email: data.email.toLowerCase(),
      message: data.message,
      source: data.source,
    };
    await db.insertInquiry(inquiry);
    return { ok: true, id: inquiry.id };
  });

export const replyToInquiryFromAdmin = createServerFn({ method: "POST" })
  .validator((value: unknown) => replyInquiryInputSchema.parse(value))
  .handler(async ({ data }) => {
    const [auth, db, mailer] = await Promise.all([
      import("./auth.server"),
      import("./db.server"),
      import("./mailer.server"),
    ]);
    await auth.requireAdminSession();
    const inquiry = await db.getInquiryById(data.id);
    if (!inquiry) throw new Error("Inquiry not found.");

    const settings = await db.getAdminSettings();
    const text = `Hello ${inquiry.name},\n\n${data.replyText}\n\n---\nYour original question:\n${inquiry.message}\n\nLIMOVIA TOURISM · Dubai & Abu Dhabi · +971 54 524 3668`;
    const html = `<div style="font-family:Arial,sans-serif;background:#f4f7f8;padding:24px;color:#13292e;"><div style="max-width:580px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dce7eb;"><div style="background:#13292e;padding:18px 24px;color:#ffffff;"><div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#d7b66a;font-weight:700;">LIMOVIA TOURISM</div><h2 style="margin:6px 0 0;font-size:18px;">${data.subject}</h2></div><div style="padding:24px;"><p style="margin:0 0 14px;font-size:15px;">Hello ${inquiry.name},</p><p style="margin:0 0 18px;font-size:15px;line-height:1.6;white-space:pre-line;">${data.replyText}</p><div style="background:#f7f9fa;padding:12px 14px;border-radius:10px;font-size:13px;color:#53666d;"><strong>Your question:</strong><br/>${inquiry.message}</div></div></div></div>`;

    const res = await mailer.dispatchFreeEmail({
      recipients: [inquiry.email],
      subject: data.subject,
      text,
      html,
      settings,
    });

    const updated =
      (await db.updateInquiry(inquiry.id, (existing) => ({
        ...existing,
        status: res.ok ? "Replied" : existing.status,
        repliedAt: res.ok ? new Date().toISOString() : existing.repliedAt,
        replyText: res.ok ? data.replyText : existing.replyText,
      }))) ?? inquiry;

    return { ok: res.ok, detail: res.detail, inquiry: updated };
  });

export const deleteServerInquiry = createServerFn({ method: "POST" })
  .validator((value: unknown) => z.object({ id: z.string().trim().min(4).max(40) }).parse(value))
  .handler(async ({ data }) => {
    const [auth, db] = await Promise.all([import("./auth.server"), import("./db.server")]);
    await auth.requireAdminSession();
    const deleted = await db.deleteInquiry(data.id);
    return { ok: deleted };
  });

export const sendBookingEmailFromAdmin = createServerFn({ method: "POST" })
  .validator((value: unknown) => sendBookingEmailInputSchema.parse(value))
  .handler(async ({ data }) => {
    const [auth, db, mailer] = await Promise.all([
      import("./auth.server"),
      import("./db.server"),
      import("./mailer.server"),
    ]);

    await auth.requireAdminSession();
    const booking = await db.getBookingById(data.bookingId);
    if (!booking) throw new Error("Booking not found.");

    const settings = await db.getAdminSettings();
    const recipients = normalizeEmailList(data.recipients);
    const content = mailer.buildBookingEmailContent({
      booking,
      kind: data.kind,
      customMessage: data.customMessage,
    });

    const result = await mailer.dispatchFreeEmail({
      recipients,
      subject: data.subject || content.subject,
      text: content.text,
      html: content.html,
      replyTo: booking.email,
      booking,
      settings,
    });

    const logEntry: BookingEmailLog = {
      id: `mail-${Date.now()}`,
      sentAt: new Date().toISOString(),
      to: recipients,
      subject: data.subject || content.subject,
      kind: data.kind,
      provider: result.provider,
      status: result.ok ? "sent" : "failed",
      detail: result.detail,
    };

    const updated =
      (await db.updateBooking(booking.id, (existing) => ({
        ...existing,
        emailLogs: [logEntry, ...(existing.emailLogs ?? [])].slice(0, 25),
      }))) ?? booking;

    return {
      ok: result.ok,
      provider: result.provider,
      detail: result.detail,
      booking: updated,
    };
  });

export const saveAdminNotificationSettings = createServerFn({ method: "POST" })
  .validator((value: unknown) => updateAdminSettingsInputSchema.parse(value))
  .handler(async ({ data }) => {
    const [auth, db] = await Promise.all([import("./auth.server"), import("./db.server")]);
    await auth.requireAdminSession();

    const current = await db.getAdminSettings();
    const nextWebhook = data.clearEmailWebhookUrl
      ? ""
      : data.emailWebhookUrl && data.emailWebhookUrl.trim()
        ? data.emailWebhookUrl.trim()
        : current.emailWebhookUrl;

    if (nextWebhook) {
      let parsed: URL;
      try {
        parsed = new URL(nextWebhook);
      } catch {
        throw new Error("Email webhook URL must be a valid https:// URL.");
      }
      if (parsed.protocol !== "https:") {
        throw new Error("Email webhook URL must use https://.");
      }
    }

    const updated = {
      ...current,
      notificationEmails: normalizeEmailList(data.notificationEmails),
      emailWebhookUrl: nextWebhook,
      notifyOnNewBooking: data.notifyOnNewBooking,
      notifyCustomerOnApproval: data.notifyCustomerOnApproval,
      notifyAdminsOnApproval: data.notifyAdminsOnApproval,
      updatedAt: new Date().toISOString(),
    };

    await db.saveAdminSettings(updated);
    return { ok: true, settings: toPublicSettings(updated) };
  });

export const sendTestNotificationEmail = createServerFn({ method: "POST" })
  .validator((value: unknown) =>
    z
      .object({
        recipients: z.array(z.string().trim().email()).min(1),
      })
      .parse(value),
  )
  .handler(async ({ data }) => {
    const [auth, db, mailer] = await Promise.all([
      import("./auth.server"),
      import("./db.server"),
      import("./mailer.server"),
    ]);

    await auth.requireAdminSession();
    const settings = await db.getAdminSettings();
    const recipients = normalizeEmailList(data.recipients);
    const subject = "LIMOVIA Admin — Email Notifications Connected";
    const text = `Your LIMOVIA TOURISM unlimited email notification system is working.\n\nAttached recipients (${recipients.length}): ${recipients.join(", ")}\nStatus: Ready for free unlimited booking notifications.`;
    const html = `<div style="font-family:Arial,sans-serif;padding:20px;background:#f4f7f8;color:#13292e;"><div style="max-width:520px;margin:0 auto;background:#fff;padding:24px;border-radius:14px;border:1px solid #dce7eb;"><h2 style="margin-top:0;color:#185b78;">LIMOVIA Email Notifications Active</h2><p>Your free unlimited email notification pipeline is connected.</p><p><strong>Recipients (${recipients.length}):</strong> ${recipients.join(", ")}</p></div></div>`;

    return mailer.dispatchFreeEmail({
      recipients,
      subject,
      text,
      html,
      settings,
    });
  });

export const updateAdminPassword = createServerFn({ method: "POST" })
  .validator((value: unknown) =>
    z
      .object({
        currentPassword: z.string().min(1).max(128),
        newPassword: z.string().min(8, "Use at least 8 characters").max(128),
      })
      .parse(value),
  )
  .handler(async ({ data }) => {
    const auth = await import("./auth.server");
    await auth.requireAdminSession();
    await auth.changeStoredAdminPassword(data.currentPassword, data.newPassword);
    return { ok: true };
  });

export const googlePlacesAutocomplete = createServerFn({ method: "POST" })
  .validator((value: unknown) => z.object({ query: z.string().trim().min(2).max(160) }).parse(value))
  .handler(async ({ data }) => {
    const getEnv = (key: string): string => {
      const fromProcess = typeof process !== "undefined" ? process.env?.[key] : undefined;
      if (typeof fromProcess === "string" && fromProcess.trim()) return fromProcess.trim();
      const globalEnv = (globalThis as { __env__?: Record<string, unknown> }).__env__;
      const fromGlobal = globalEnv?.[key];
      if (typeof fromGlobal === "string" && fromGlobal.trim()) return fromGlobal.trim();
      return "";
    };

    const key =
      getEnv("VITE_GOOGLE_PLACES_API_KEY") ||
      getEnv("GOOGLE_PLACES_API_KEY") ||
      getEnv("VITE_GOOGLE_MAPS_API_KEY");
    if (!key) return { source: "none" as const, places: [] as Array<{ label: string; sublabel: string; kind: "airport" | "district" | "landmark"; placeId: string; lat: number; lng: number }> };

    // 1. Try Google Places API (New)
    try {
      const res = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": key,
        },
        body: JSON.stringify({
          input: data.query,
          includedRegionCodes: ["ae"],
          languageCode: "en",
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          suggestions?: Array<{
            placePrediction?: {
              placeId?: string;
              text?: { text?: string };
              structuredFormat?: {
                mainText?: { text?: string };
                secondaryText?: { text?: string };
              };
              types?: string[];
            };
          }>;
        };
        const places = (json.suggestions ?? [])
          .map((s) => s.placePrediction)
          .filter((p): p is NonNullable<typeof p> => Boolean(p?.placeId))
          .slice(0, 8)
          .map((p) => {
            const label = p.structuredFormat?.mainText?.text || p.text?.text || data.query;
            const sublabel = p.structuredFormat?.secondaryText?.text || "United Arab Emirates";
            const isAirport =
              (p.types ?? []).includes("airport") ||
              /airport|terminal|dxb|auh|dwc/i.test(`${label} ${sublabel}`);
            return {
              label,
              sublabel,
              kind: (isAirport ? "airport" : "district") as "airport" | "district" | "landmark",
              placeId: p.placeId!,
              lat: 25.2048,
              lng: 55.2708,
            };
          });
        if (places.length > 0) {
          return { source: "google" as const, places };
        }
      }
    } catch {
      // Fall through to legacy Places endpoint
    }

    // 2. Try Legacy Google Places Autocomplete REST API
    try {
      const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(data.query)}&components=country:ae&language=en&key=${encodeURIComponent(key)}`;
      const res = await fetch(url);
      if (res.ok) {
        const json = (await res.json()) as {
          status?: string;
          predictions?: Array<{
            place_id: string;
            description: string;
            structured_formatting?: { main_text?: string; secondary_text?: string };
            types?: string[];
          }>;
        };
        if (json.status === "OK" && Array.isArray(json.predictions)) {
          const places = json.predictions.slice(0, 8).map((pred) => {
            const label = pred.structured_formatting?.main_text || pred.description;
            const sublabel = pred.structured_formatting?.secondary_text || "United Arab Emirates";
            const isAirport =
              (pred.types ?? []).includes("airport") ||
              /airport|terminal|dxb|auh|dwc/i.test(`${label} ${sublabel}`);
            return {
              label,
              sublabel,
              kind: (isAirport ? "airport" : "district") as "airport" | "district" | "landmark",
              placeId: pred.place_id,
              lat: 25.2048,
              lng: 55.2708,
            };
          });
          if (places.length > 0) {
            return { source: "google" as const, places };
          }
        }
      }
    } catch {
      // Fall through to empty
    }

    return { source: "none" as const, places: [] as Array<{ label: string; sublabel: string; kind: "airport" | "district" | "landmark"; placeId: string; lat: number; lng: number }> };
  });

export const googlePlaceDetails = createServerFn({ method: "POST" })
  .validator((value: unknown) => z.object({ placeId: z.string().trim().min(2).max(240) }).parse(value))
  .handler(async ({ data }) => {
    const getEnv = (key: string): string => {
      const fromProcess = typeof process !== "undefined" ? process.env?.[key] : undefined;
      if (typeof fromProcess === "string" && fromProcess.trim()) return fromProcess.trim();
      const globalEnv = (globalThis as { __env__?: Record<string, unknown> }).__env__;
      const fromGlobal = globalEnv?.[key];
      if (typeof fromGlobal === "string" && fromGlobal.trim()) return fromGlobal.trim();
      return "";
    };

    const key =
      getEnv("VITE_GOOGLE_PLACES_API_KEY") ||
      getEnv("GOOGLE_PLACES_API_KEY") ||
      getEnv("VITE_GOOGLE_MAPS_API_KEY");
    if (!key) return null;

    // 1. Places API (New)
    try {
      const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(data.placeId)}?fields=location`, {
        headers: { "X-Goog-Api-Key": key },
      });
      if (res.ok) {
        const json = (await res.json()) as { location?: { latitude?: number; longitude?: number } };
        if (typeof json.location?.latitude === "number" && typeof json.location?.longitude === "number") {
          return { lat: json.location.latitude, lng: json.location.longitude };
        }
      }
    } catch {
      // Fallback to legacy
    }

    // 2. Legacy Places Details
    try {
      const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(data.placeId)}&fields=geometry&key=${encodeURIComponent(key)}`;
      const res = await fetch(url);
      if (res.ok) {
        const json = (await res.json()) as {
          result?: { geometry?: { location?: { lat?: number; lng?: number } } };
        };
        const loc = json.result?.geometry?.location;
        if (typeof loc?.lat === "number" && typeof loc?.lng === "number") {
          return { lat: loc.lat, lng: loc.lng };
        }
      }
    } catch {
      // Ignore
    }
    return null;
  });

export { bookingStatusLabel };
