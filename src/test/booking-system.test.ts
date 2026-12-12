import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

vi.mock("@tanstack/react-start/server-only", () => ({}));

import {
  bookingStatusLabel,
  createBookingInputSchema,
  normalizeEmailList,
  toPublicTrackedBooking,
  type BookingRecord,
} from "@/lib/booking-types";
import {
  checkLoginRateLimit,
  clearLoginFailures,
  hashPassword,
  recordFailedLogin,
  signSessionToken,
  timingSafeEqualText,
  verifyPasswordHash,
  verifySessionToken,
} from "@/lib/auth.server";
import {
  deleteBooking,
  getAdminSettings,
  getBookingById,
  insertBooking,
  listBookings,
  saveAdminSettings,
  updateBooking,
} from "@/lib/db.server";
import { buildBookingEmailContent, resolveNotificationEmails } from "@/lib/mailer.server";

let tempDataDir = "";

beforeAll(async () => {
  tempDataDir = await fs.mkdtemp(path.join(os.tmpdir(), "limovia-test-"));
  process.env["LIMOVIA_DATA_DIR"] = tempDataDir;
});

afterAll(async () => {
  delete process.env["LIMOVIA_DATA_DIR"];
  if (tempDataDir) {
    await fs.rm(tempDataDir, { recursive: true, force: true });
  }
});

describe("booking types & email normalization", () => {
  it("deduplicates, normalizes, and accepts unlimited valid email addresses", () => {
    const raw = Array.from({ length: 25 }, (_, i) => `Team${i}@Example.com`);
    const result = normalizeEmailList(["Admin@Limovia.com", "admin@limovia.com", "bad-email", ...raw]);
    expect(result).toHaveLength(26);
    expect(result[0]).toBe("admin@limovia.com");
    expect(result).not.toContain("bad-email");
  });

  it("validates booking payloads and strips trackingCode from public tracked view", () => {
    const parsed = createBookingInputSchema.parse({
      car: "Mercedes-Benz S-Class",
      category: "VIP Sedan",
      service: "Airport transfer",
      pickup: "DXB Terminal 3",
      dropoff: "Burj Al Arab",
      date: "2027-02-01",
      time: "18:00",
      passengers: 2,
      luggage: 3,
      fullName: "Omar Al Mansoor",
      email: "omar@example.com",
      phone: "+971 50 555 1234",
    });

    const record: BookingRecord = {
      id: "LM-2702-9K3P",
      trackingCode: "SECRET9",
      createdAt: "2027-01-01T10:00:00.000Z",
      updatedAt: "2027-01-01T10:00:00.000Z",
      status: "Confirmed",
      ...parsed,
      flight: parsed.flight,
      notes: parsed.notes,
      language: "EN",
      source: "website",
    };

    const publicView = toPublicTrackedBooking(record);
    expect(publicView.id).toBe("LM-2702-9K3P");
    expect(bookingStatusLabel(publicView.status)).toBe("Approved");
    expect("trackingCode" in publicView).toBe(false);
    expect("email" in publicView).toBe(false);
  });
});

describe("admin security: PBKDF2 hashing, HMAC sessions & rate limit", () => {
  it("hashes and verifies passwords with unique random salts", async () => {
    const h1 = await hashPassword("StrongPass!2026");
    const h2 = await hashPassword("StrongPass!2026");
    expect(h1).not.toBe(h2);
    expect(await verifyPasswordHash("StrongPass!2026", h1)).toBe(true);
    expect(await verifyPasswordHash("WrongPass!2026", h1)).toBe(false);
  });

  it("signs and verifies HMAC-SHA256 session tokens and rejects tampering", async () => {
    const secret = "test-session-secret-key-2026";
    const token = await signSessionToken(secret, 3600);
    expect(await verifySessionToken(token, secret)).toBe(true);
    expect(await verifySessionToken(`${token}tampered`, secret)).toBe(false);
    expect(await verifySessionToken(token, "wrong-secret")).toBe(false);

    const expired = await signSessionToken(secret, -10);
    expect(await verifySessionToken(expired, secret)).toBe(false);
  });

  it("compares strings in constant time and locks brute-force login attempts", async () => {
    expect(await timingSafeEqualText("abc123", "abc123")).toBe(true);
    expect(await timingSafeEqualText("abc123", "abc124")).toBe(false);

    const key = "test-ip-1";
    clearLoginFailures(key);
    for (let i = 0; i < 4; i += 1) {
      recordFailedLogin(key);
      expect(checkLoginRateLimit(key).allowed).toBe(true);
    }
    recordFailedLogin(key);
    expect(checkLoginRateLimit(key).allowed).toBe(false);
    clearLoginFailures(key);
    expect(checkLoginRateLimit(key).allowed).toBe(true);
  });
});

describe("persistent booking database & unlimited email settings", () => {
  it("creates, reads, approves, deletes bookings and stores unlimited emails", async () => {
    const booking: BookingRecord = {
      id: "LM-2612-ABCD",
      trackingCode: "7K9P2M",
      createdAt: "2026-12-12T10:00:00.000Z",
      updatedAt: "2026-12-12T10:00:00.000Z",
      status: "New",
      car: "Cadillac Escalade",
      category: "VIP Airport SUV",
      service: "Airport transfer",
      pickup: "DXB Terminal 3",
      dropoff: "Atlantis The Royal",
      date: "2026-12-20",
      time: "15:30",
      passengers: 4,
      luggage: 4,
      flight: "EK203",
      fullName: "Aisha Al Nahyan",
      email: "aisha@example.com",
      phone: "+971 54 111 2222",
      notes: "Child seat",
      language: "EN",
      source: "website",
    };

    await insertBooking(booking);
    const fetched = await getBookingById("lm-2612-abcd");
    expect(fetched?.fullName).toBe("Aisha Al Nahyan");

    const approved = await updateBooking(booking.id, (existing) => ({
      ...existing,
      status: "Confirmed",
      approvedAt: "2026-12-12T10:05:00.000Z",
      chauffeurInfo: "Chauffeur Tariq · +971 50 999 8888",
    }));
    expect(approved?.status).toBe("Confirmed");
    expect(approved?.chauffeurInfo).toContain("Tariq");

    const all = await listBookings();
    expect(all.some((item) => item.id === booking.id)).toBe(true);

    const currentSettings = await getAdminSettings();
    const unlimitedList = Array.from({ length: 15 }, (_, i) => `dispatcher${i + 1}@limovia.test`);
    await saveAdminSettings({
      ...currentSettings,
      notificationEmails: unlimitedList,
    });

    const savedSettings = await getAdminSettings();
    expect(resolveNotificationEmails(savedSettings)).toHaveLength(15);

    const emailDoc = buildBookingEmailContent({ booking: approved!, kind: "approved" });
    expect(emailDoc.subject).toContain(booking.id);
    expect(emailDoc.html).toContain("Approved");
    expect(emailDoc.html).toContain("/track?id=LM-2612-ABCD&amp;code=7K9P2M");

    const removed = await deleteBooking(booking.id);
    expect(removed).toBe(true);
    expect(await getBookingById(booking.id)).toBeNull();
  });
});
