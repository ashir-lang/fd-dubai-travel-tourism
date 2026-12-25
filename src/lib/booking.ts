import { z } from "zod";
import type { Car } from "@/lib/cars";

/** WhatsApp number every booking is sent to (digits only, no +). */
export const BOOKING_WHATSAPP = "971545243668";

/** Cars that lead the home page and the car step, in display order. */
export const FEATURED_CAR_SLUGS = [
  "mercedes-v-class",
  "cadillac-escalade",
  "gmc-yukon-xl",
  "mercedes-s-class",
  "bmw-7-series",
] as const;

export const SERVICES = [
  "Hourly chauffeur",
  "City to City",
  "Airport transfer",
  "Dubai–Abu Dhabi",
  "Wedding transfer",
  "Private tour",
] as const;

export const MAX_PASSENGERS = 50;
export const MAX_LUGGAGE = 30;

export const tripSchema = z.object({
  service: z.enum(SERVICES),
  pickup: z.string().trim().min(1, "Enter a pickup location").max(160, "Keep it under 160 characters"),
  dropoff: z.string().trim().min(1, "Enter a drop-off location").max(160, "Keep it under 160 characters"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Choose a time"),
  passengers: z.number().int().min(1, "At least 1 passenger").max(MAX_PASSENGERS),
  luggage: z.number().int().min(0).max(MAX_LUGGAGE),
  flight: z.string().trim().max(20, "Keep it under 20 characters"),
  fullName: z.string().trim().min(2, "Enter your full name").max(80, "Keep it under 80 characters"),
  email: z.string().trim().email("Enter a valid email address").max(120, "Keep it under 120 characters"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number with country code"),
  notes: z.string().trim().max(400, "Keep it under 400 characters"),
});

export type Trip = z.infer<typeof tripSchema>;

export function buildBookingMessage(trip: Trip, car: Pick<Car, "brand" | "name" | "category">, language = "EN", price?: { aed: number; formatted: string; currencyCode: string }) {
  const lines = [
    "*New LIMOVIA Tourism Booking Request*",
    "",
    `*Vehicle:* ${car.brand} ${car.name} (${car.category})`,
    `*Service:* ${trip.service}`,
    `*Pickup:* ${trip.pickup}`,
    `*Drop-off:* ${trip.dropoff}`,
    `*Date:* ${trip.date}`,
    `*Time:* ${trip.time}`,
    `*Passengers:* ${trip.passengers}`,
    `*Luggage:* ${trip.luggage}`,
  ];
  if (trip.flight) lines.push(`*Flight number:* ${trip.flight}`);
  if (price) {
    lines.push("", `*Estimated price:* AED ${price.aed}`);
    if (price.currencyCode !== "AED") lines.push(`*Price in ${price.currencyCode}:* ${price.formatted}`);
  }
  lines.push("", `*Name:* ${trip.fullName}`, `*Phone / WhatsApp:* ${trip.phone}`);
  if (trip.notes) lines.push(`*Notes:* ${trip.notes}`);
  lines.push(`*Language:* ${language}`);
  return lines.join("\n");
}

export function bookingWhatsAppUrl(message: string) {
  return `https://wa.me/${BOOKING_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

export type CarQuote = {
  priceAed: number;
  originalAed: number;
  discountPercent: number;
  luggageCapacity: number;
  unitLabel: string;
  included: string[];
};

const CATEGORY_BASE_AED: Record<string, number> = {
  "VIP Van": 390,
  "VIP Airport SUV": 490,
  "VIP Chauffeur": 450,
  "Family SUV": 420,
  "Family MPV": 340,
  "Group Coach": 790,
  "Executive Sedan": 350,
  "Luxury SUV": 550,
  "Ultra Luxury": 1150,
  "Super Luxury": 1250,
  "Supercar": 1650,
  "Sports GT": 1350,
};

export function getCarBookingQuote(
  car: Pick<Car, "category" | "seats" | "name">,
  service: string,
): CarQuote {
  const base = CATEGORY_BASE_AED[car.category] ?? 450;
  const serviceMultiplier =
    service === "Dubai–Abu Dhabi" || service === "City to City"
      ? 1.8
      : service === "Private tour"
        ? 1.5
        : service === "Wedding transfer"
          ? 1.4
          : service === "Hourly chauffeur"
            ? 1.25
            : 1;

  const priceAed = Math.round((base * serviceMultiplier) / 10) * 10;
  const discountPercent = 20;
  const originalAed = Math.round(priceAed / (1 - discountPercent / 100) / 10) * 10;
  const luggageCapacity = car.seats >= 10 ? 20 : car.seats >= 7 ? 6 : car.seats >= 4 ? 3 : 2;
  const unitLabel =
    service === "Hourly chauffeur"
      ? "Min. 3 hours · Chauffeur & fuel incl."
      : service === "Airport transfer"
        ? "One-way · 10 min free waiting"
        : "Private chauffeur · All fees incl.";

  return {
    priceAed,
    originalAed,
    discountPercent,
    luggageCapacity,
    unitLabel,
    included: ["Meet & Greet", "WiFi", "Bottled water", "Premium audio", "USB chargers"],
  };
}
