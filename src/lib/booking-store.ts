import { createServerFn } from "@tanstack/react-start";

export type BookingRecord = {
  id: string;
  createdAt: string;
  status: "New" | "Called" | "Confirmed" | "Cancelled";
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
  phone: string;
  notes: string;
  language: string;
};

const mongoConfig = () => {
  const url = process.env.MONGODB_DATA_API_URL;
  const apiKey = process.env.MONGODB_DATA_API_KEY;
  const dataSource = process.env.MONGODB_DATA_SOURCE;
  if (!url || !apiKey || !dataSource) return null;
  return { url: url.replace(/\/$/, ""), apiKey, dataSource };
};

async function mongoAction(action: "find" | "insertOne" | "updateOne" | "deleteOne", body: Record<string, unknown>) {
  const config = mongoConfig();
  if (!config) return null;

  const response = await fetch(`${config.url}/action/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": config.apiKey },
    body: JSON.stringify({
      dataSource: config.dataSource,
      database: "limovia",
      collection: "bookings",
      ...body,
    }),
  });

  if (!response.ok) throw new Error(`MongoDB booking action failed: ${response.status}`);
  return response.json();
}

export const listServerBookings = createServerFn({ method: "GET" }).handler(async () => {
  if (!mongoConfig()) return { configured: false, bookings: [] as BookingRecord[] };
  const result = await mongoAction("find", { sort: { createdAt: -1 }, limit: 500 }) as { documents?: BookingRecord[] };
  return { configured: true, bookings: result.documents ?? [] };
});

export const createServerBooking = createServerFn({ method: "POST" }).inputValidator((value: BookingRecord) => value).handler(async ({ data }) => {
  if (!mongoConfig()) return { configured: false, id: data.id };
  await mongoAction("insertOne", { document: data });
  return { configured: true, id: data.id };
});

export const updateServerBooking = createServerFn({ method: "POST" }).inputValidator((value: { id: string; status: BookingRecord["status"] }) => value).handler(async ({ data }) => {
  if (!mongoConfig()) return { configured: false };
  await mongoAction("updateOne", { filter: { id: data.id }, update: { $set: { status: data.status } } });
  return { configured: true };
});

export const deleteServerBooking = createServerFn({ method: "POST" }).inputValidator((value: { id: string }) => value).handler(async ({ data }) => {
  if (!mongoConfig()) return { configured: false };
  await mongoAction("deleteOne", { filter: { id: data.id } });
  return { configured: true };
});
