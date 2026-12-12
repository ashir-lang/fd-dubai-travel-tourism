import { describe, expect, it } from "vitest";
import { bookingWhatsAppUrl, buildBookingMessage, tripSchema, FEATURED_CAR_SLUGS } from "@/lib/booking";
import { cars } from "@/lib/cars";

const trip = {
  service: "Airport transfer" as const,
  pickup: "DXB Terminal 3",
  dropoff: "Palm Jumeirah",
  date: "2027-01-15",
  time: "14:30",
  passengers: 3,
  luggage: 4,
  flight: "EK203",
  fullName: "Sara Khan",
  email: "sara@example.com",
  phone: "+971 50 123 4567",
  notes: "",
};

describe("booking", () => {
  it("sends the booking to WhatsApp +971545243668", () => {
    const url = bookingWhatsAppUrl("hello there");
    expect(url.startsWith("https://wa.me/971545243668?text=")).toBe(true);
    expect(decodeURIComponent(url.split("text=")[1] ?? "")).toBe("hello there");
  });

  it("puts locations, luggage, passengers and the chosen car in the message", () => {
    const msg = buildBookingMessage(tripSchema.parse(trip), { brand: "Cadillac", name: "Escalade", category: "VIP Airport SUV" });
    for (const part of ["Cadillac Escalade", "DXB Terminal 3", "Palm Jumeirah", "*Passengers:* 3", "*Luggage:* 4", "EK203", "Sara Khan", "2027-01-15", "14:30"]) {
      expect(msg).toContain(part);
    }
  });

  it("does not let a customer continue without locations", () => {
    expect(tripSchema.safeParse({ ...trip, pickup: "  " }).success).toBe(false);
    expect(tripSchema.safeParse({ ...trip, dropoff: "" }).success).toBe(false);
  });

  it("features V-Class, S-Class, Escalade, GMC and BMW 7 Series", () => {
    const names = FEATURED_CAR_SLUGS.map((s) => cars.find((c) => c.slug === s)?.name);
    expect(names).toEqual(["V-Class / Viano", "S-Class", "Escalade", "Yukon XL", "7 Series"]);
  });
});
