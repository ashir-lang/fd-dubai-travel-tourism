import { z } from "zod";
import { MAX_LUGGAGE, MAX_PASSENGERS, SERVICES } from "@/lib/booking";

export const BOOKING_STATUSES = ["New", "Called", "Confirmed", "Cancelled", "Rescheduled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export type BookingEmailLog = {
  id: string;
  sentAt: string;
  to: string[];
  subject: string;
  kind: "new_booking" | "approved" | "cancelled" | "status_update" | "manual";
  provider: string;
  status: "sent" | "failed";
  detail?: string | undefined;
};

export type BookingRecord = {
  id: string;
  trackingCode: string;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string | undefined;
  status: BookingStatus;
  car: string;
  carSlug?: string | undefined;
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
  email: string;
  phone: string;
  notes: string;
  adminNote?: string | undefined;
  chauffeurInfo?: string | undefined;
  language: string;
  source: "website" | "whatsapp";
  emailLogs?: BookingEmailLog[] | undefined;
};

export type PublicTrackedBooking = {
  id: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string | undefined;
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
  notes: string;
  adminNote?: string | undefined;
  chauffeurInfo?: string | undefined;
  language: string;
};

export type StoredAdminSettings = {
  notificationEmails: string[];
  emailWebhookUrl: string;
  notifyOnNewBooking: boolean;
  notifyCustomerOnApproval: boolean;
  notifyAdminsOnApproval: boolean;
  adminPasswordHash?: string | undefined;
  sessionSecret?: string | undefined;
  updatedAt: string;
};

export type PublicAdminSettings = {
  notificationEmails: string[];
  hasEmailWebhookUrl: boolean;
  emailWebhookUrlMasked: string;
  envEmailWebhookConfigured: boolean;
  notifyOnNewBooking: boolean;
  notifyCustomerOnApproval: boolean;
  notifyAdminsOnApproval: boolean;
  updatedAt: string;
};

export type DatabaseInfo = {
  provider: "turso" | "upstash" | "mongodb" | "local-file" | "memory";
  label: string;
  persistent: boolean;
};

export const createBookingInputSchema = z.object({
  car: z.string().trim().min(1).max(120),
  carSlug: z.string().trim().max(120).optional().default(""),
  category: z.string().trim().min(1).max(80),
  service: z.enum(SERVICES),
  pickup: z.string().trim().min(1).max(160),
  dropoff: z.string().trim().min(1).max(160),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  passengers: z.number().int().min(1).max(MAX_PASSENGERS),
  luggage: z.number().int().min(0).max(MAX_LUGGAGE),
  flight: z.string().trim().max(20).optional().default(""),
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/),
  notes: z.string().trim().max(400).optional().default(""),
  language: z.string().trim().min(2).max(10).optional().default("EN"),
  source: z.enum(["website", "whatsapp"]).optional().default("website"),
});

export type CreateBookingInput = z.infer<typeof createBookingInputSchema>;

export const trackBookingInputSchema = z.object({
  bookingId: z.string().trim().min(4).max(40),
  verifier: z.string().trim().min(3).max(120),
});

export const updateBookingInputSchema = z.object({
  id: z.string().trim().min(4).max(40),
  status: z.enum(BOOKING_STATUSES),
  adminNote: z.string().trim().max(500).optional(),
  chauffeurInfo: z.string().trim().max(300).optional(),
  sendNotificationEmail: z.boolean().optional().default(true),
});

export const sendBookingEmailInputSchema = z.object({
  bookingId: z.string().trim().min(4).max(40),
  recipients: z.array(z.string().trim().email().max(120)).min(1),
  subject: z.string().trim().min(1).max(160),
  customMessage: z.string().trim().max(2000).optional().default(""),
  kind: z.enum(["new_booking", "approved", "cancelled", "status_update", "manual"]).optional().default("manual"),
});

export const updateAdminSettingsInputSchema = z.object({
  notificationEmails: z.array(z.string().trim().email().max(120)),
  emailWebhookUrl: z.string().trim().max(500).optional(),
  clearEmailWebhookUrl: z.boolean().optional().default(false),
  notifyOnNewBooking: z.boolean(),
  notifyCustomerOnApproval: z.boolean(),
  notifyAdminsOnApproval: z.boolean(),
});

export type InquiryRecord = {
  id: string;
  createdAt: string;
  status: "New" | "Replied";
  name: string;
  email: string;
  message: string;
  source: "chat_widget" | "contact_page";
  repliedAt?: string | undefined;
  replyText?: string | undefined;
};

export const createInquiryInputSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().email("Enter a valid email address").max(120),
  message: z.string().trim().min(2, "Enter your question or message").max(1500),
  source: z.enum(["chat_widget", "contact_page"]).optional().default("chat_widget"),
});

export const replyInquiryInputSchema = z.object({
  id: z.string().trim().min(4).max(40),
  subject: z.string().trim().min(1).max(160),
  replyText: z.string().trim().min(1).max(3000),
});

export function normalizeEmailList(emails: string[]): string[] {
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const raw of emails) {
    const email = raw.trim().toLowerCase();
    if (!email || seen.has(email)) continue;
    if (z.string().email().safeParse(email).success) {
      seen.add(email);
      clean.push(email);
    }
  }
  return clean;
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function bookingStatusLabel(status: BookingStatus): string {
  switch (status) {
    case "New":
      return "Pending Approval";
    case "Called":
      return "In Review";
    case "Confirmed":
      return "Approved";
    case "Cancelled":
      return "Cancelled";
    case "Rescheduled":
      return "Rescheduled";
  }
}

export function maskSecretUrl(url: string): string {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    const tail = parsed.pathname.length > 10 ? `...${parsed.pathname.slice(-8)}` : parsed.pathname;
    return `${parsed.origin}${tail}`;
  } catch {
    return url.length > 16 ? `${url.slice(0, 12)}...${url.slice(-4)}` : "Configured";
  }
}

export function toPublicTrackedBooking(booking: BookingRecord): PublicTrackedBooking {
  return {
    id: booking.id,
    status: booking.status,
    createdAt: booking.createdAt,
    updatedAt: booking.updatedAt,
    approvedAt: booking.approvedAt,
    car: booking.car,
    category: booking.category,
    service: booking.service,
    pickup: booking.pickup,
    dropoff: booking.dropoff,
    date: booking.date,
    time: booking.time,
    passengers: booking.passengers,
    luggage: booking.luggage,
    flight: booking.flight,
    fullName: booking.fullName,
    notes: booking.notes,
    adminNote: booking.adminNote,
    chauffeurInfo: booking.chauffeurInfo,
    language: booking.language,
  };
}
