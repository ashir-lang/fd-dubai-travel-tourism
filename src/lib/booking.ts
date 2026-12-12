import { z } from "zod";
import type { Car } from "@/lib/cars";

/** WhatsApp number every booking is sent to (digits only, no +). */
export const BOOKING_WHATSAPP = "971545243668";

/** Cars that lead the home page and the car step, in display order. */
export const FEATURED_CAR_SLUGS = [
  "mercedes-v-class",
  "mercedes-s-class",
  "cadillac-escalade",
  "gmc-yukon-xl",
  "bmw-7-series",
] as const;

export const SERVICES = [
  "Airport transfer",
  "Hourly chauffeur",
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

export function buildBookingMessage(trip: Trip, car: Pick<Car, "brand" | "name" | "category">, language = "EN") {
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
  lines.push("", `*Name:* ${trip.fullName}`, `*Phone / WhatsApp:* ${trip.phone}`);
  if (trip.notes) lines.push(`*Notes:* ${trip.notes}`);
  lines.push(`*Language:* ${language}`);
  return lines.join("\n");
}

export function bookingWhatsAppUrl(message: string) {
  return `https://wa.me/${BOOKING_WHATSAPP}?text=${encodeURIComponent(message)}`;
}
