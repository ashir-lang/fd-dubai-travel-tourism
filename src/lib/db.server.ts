import "@tanstack/react-start/server-only";
import type { BookingRecord, DatabaseInfo, InquiryRecord, StoredAdminSettings } from "@/lib/booking-types";
import { normalizeEmailList } from "@/lib/booking-types";

const SETTINGS_KEY = "admin_settings";

function getServerEnv(key: string): string | undefined {
  const fromProcess = typeof process !== "undefined" ? process.env?.[key] : undefined;
  if (typeof fromProcess === "string" && fromProcess.trim()) return fromProcess.trim();
  const globalEnv = (globalThis as { __env__?: Record<string, unknown> }).__env__;
  const fromGlobal = globalEnv?.[key];
  if (typeof fromGlobal === "string" && fromGlobal.trim()) return fromGlobal.trim();
  return undefined;
}

function defaultSettings(): StoredAdminSettings {
  const envEmails = (getServerEnv("ADMIN_NOTIFICATION_EMAILS") ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  return {
    notificationEmails: normalizeEmailList(envEmails),
    emailWebhookUrl: "",
    notifyOnNewBooking: true,
    notifyCustomerOnApproval: true,
    notifyAdminsOnApproval: true,
    updatedAt: new Date(0).toISOString(),
  };
}

function getTursoConfig() {
  const rawUrl = getServerEnv("TURSO_DATABASE_URL");
  const authToken = getServerEnv("TURSO_AUTH_TOKEN");
  if (!rawUrl || !authToken) return null;
  const httpUrl = rawUrl.replace(/^libsql:\/\//i, "https://").replace(/\/$/, "");
  return { httpUrl, authToken };
}

function getUpstashConfig() {
  const url = getServerEnv("UPSTASH_REDIS_REST_URL") || getServerEnv("KV_REST_API_URL");
  const token = getServerEnv("UPSTASH_REDIS_REST_TOKEN") || getServerEnv("KV_REST_API_TOKEN");
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

function getMongoConfig() {
  const url = getServerEnv("MONGODB_DATA_API_URL");
  const apiKey = getServerEnv("MONGODB_DATA_API_KEY");
  const dataSource = getServerEnv("MONGODB_DATA_SOURCE");
  if (!url || !apiKey || !dataSource) return null;
  return { url: url.replace(/\/$/, ""), apiKey, dataSource };
}

let localFsUnavailable = false;

function canUseNodeFs(): boolean {
  return !localFsUnavailable && typeof process !== "undefined" && Boolean(process.versions?.node);
}

export function getDatabaseInfo(): DatabaseInfo {
  if (getTursoConfig()) {
    return { provider: "turso", label: "Turso Edge SQLite", persistent: true };
  }
  if (getUpstashConfig()) {
    return { provider: "upstash", label: "Upstash / Vercel KV Redis", persistent: true };
  }
  if (getMongoConfig()) {
    return { provider: "mongodb", label: "MongoDB Atlas", persistent: true };
  }
  if (canUseNodeFs()) {
    return { provider: "local-file", label: "Local Server Database (.data/limovia-db.json)", persistent: true };
  }
  return { provider: "memory", label: "Server Memory (Connect Turso or Upstash/Vercel KV for cloud persistence)", persistent: false };
}

// ---------------------------------------------------------------------------
// Turso (libSQL HTTP v2 pipeline)
// ---------------------------------------------------------------------------
let tursoReadyPromise: Promise<void> | null = null;

type TursoArg = { type: "text"; value: string } | { type: "null" };

function tursoText(value: string | undefined | null): TursoArg {
  return value === undefined || value === null ? { type: "null" } : { type: "text", value };
}

async function tursoPipeline(statements: Array<{ sql: string; args?: TursoArg[] }>) {
  const config = getTursoConfig();
  if (!config) throw new Error("Turso is not configured");

  const response = await fetch(`${config.httpUrl}/v2/pipeline`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.authToken}`,
    },
    body: JSON.stringify({
      requests: [
        ...statements.map((stmt) => ({
          type: "execute",
          stmt: { sql: stmt.sql, args: stmt.args ?? [] },
        })),
        { type: "close" },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Turso HTTP error: ${response.status}`);
  }

  const payload = (await response.json()) as {
    results?: Array<{
      type: string;
      error?: { message?: string };
      response?: {
        result?: {
          cols?: Array<{ name: string }>;
          rows?: Array<Array<{ type: string; value?: string | null }>>;
        };
      };
    }>;
  };

  for (const res of payload.results ?? []) {
    if (res.type === "error" || res.error) {
      throw new Error(res.error?.message || "Turso query execution failed");
    }
  }

  return payload.results ?? [];
}

async function ensureTursoSchema() {
  if (!tursoReadyPromise) {
    tursoReadyPromise = tursoPipeline([
      {
        sql: `CREATE TABLE IF NOT EXISTS bookings (
          id TEXT PRIMARY KEY,
          created_at TEXT NOT NULL,
          status TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          tracking_code TEXT NOT NULL,
          data TEXT NOT NULL
        )`,
      },
      { sql: `CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON bookings (created_at DESC)` },
      { sql: `CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings (status)` },
      {
        sql: `CREATE TABLE IF NOT EXISTS kv_settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        )`,
      },
      {
        sql: `CREATE TABLE IF NOT EXISTS inquiries (
          id TEXT PRIMARY KEY,
          created_at TEXT NOT NULL,
          data TEXT NOT NULL
        )`,
      },
      { sql: `CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries (created_at DESC)` },
    ])
      .then(() => undefined)
      .catch((err) => {
        tursoReadyPromise = null;
        throw err;
      });
  }
  return tursoReadyPromise;
}

function tursoFirstCellText(
  result: Awaited<ReturnType<typeof tursoPipeline>>[number] | undefined,
  rowIndex = 0,
  colIndex = 0,
): string | null {
  const cell = result?.response?.result?.rows?.[rowIndex]?.[colIndex];
  if (!cell || cell.type === "null") return null;
  return cell.value ?? null;
}

// ---------------------------------------------------------------------------
// Upstash Redis REST
// ---------------------------------------------------------------------------
const UPSTASH_BOOKINGS_HASH = "limovia:bookings:v1";
const UPSTASH_BOOKINGS_INDEX = "limovia:bookings:idx:v1";
const UPSTASH_SETTINGS_KEY = "limovia:settings:v1";
const UPSTASH_INQUIRIES_HASH = "limovia:inquiries:v1";
const UPSTASH_INQUIRIES_INDEX = "limovia:inquiries:idx:v1";

async function upstashPipeline(commands: Array<Array<string | number>>) {
  const config = getUpstashConfig();
  if (!config) throw new Error("Upstash Redis is not configured");

  const response = await fetch(`${config.url}/pipeline`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.token}`,
    },
    body: JSON.stringify(commands),
  });

  if (!response.ok) {
    throw new Error(`Upstash REST error: ${response.status}`);
  }

  const results = (await response.json()) as Array<{ result?: unknown; error?: string }>;
  for (const entry of results) {
    if (entry.error) throw new Error(`Upstash command failed: ${entry.error}`);
  }
  return results;
}

// ---------------------------------------------------------------------------
// MongoDB Atlas Data API (Legacy / optional compatibility)
// ---------------------------------------------------------------------------
async function mongoAction(
  collection: "bookings" | "settings",
  action: "find" | "findOne" | "insertOne" | "updateOne" | "deleteOne",
  body: Record<string, unknown>,
) {
  const config = getMongoConfig();
  if (!config) throw new Error("MongoDB Data API is not configured");

  const response = await fetch(`${config.url}/action/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": config.apiKey },
    body: JSON.stringify({
      dataSource: config.dataSource,
      database: "limovia",
      collection,
      ...body,
    }),
  });

  if (!response.ok) throw new Error(`MongoDB booking action failed: ${response.status}`);
  return response.json();
}

// ---------------------------------------------------------------------------
// Local File + In-Memory Fallback (Zero-config dev & test persistence)
// ---------------------------------------------------------------------------
type LocalDbShape = {
  bookings: BookingRecord[];
  inquiries: InquiryRecord[];
  settings: StoredAdminSettings;
};

let memoryDb: LocalDbShape | null = null;
let fileLock: Promise<void> = Promise.resolve();

function withFileLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = fileLock.then(fn, fn);
  fileLock = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

async function getLocalDataFilePath(): Promise<string> {
  const path = await import("node:path");
  const os = await import("node:os");
  const customDir = getServerEnv("LIMOVIA_DATA_DIR");
  if (customDir) return path.join(customDir, "limovia-db.json");
  // On Vercel / read-only serverless environments, /var/task is read-only; use /tmp
  if (getServerEnv("VERCEL")) {
    return path.join(os.tmpdir(), "limovia-db.json");
  }
  return path.join(process.cwd(), ".data", "limovia-db.json");
}

function getMemoryDb(): LocalDbShape {
  if (!memoryDb) memoryDb = { bookings: [], inquiries: [], settings: defaultSettings() };
  return memoryDb;
}

async function readLocalDb(): Promise<LocalDbShape> {
  if (!canUseNodeFs()) {
    return getMemoryDb();
  }
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const filePath = await getLocalDataFilePath();

    try {
      const raw = await fs.readFile(filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<LocalDbShape>;
      return {
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        settings: { ...defaultSettings(), ...(parsed.settings ?? {}) },
      };
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === "ENOENT") {
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        const initial: LocalDbShape = { bookings: [], inquiries: [], settings: defaultSettings() };
        await fs.writeFile(filePath, JSON.stringify(initial, null, 2), "utf8");
        return initial;
      }
      throw err;
    }
  } catch {
    // Edge / read-only filesystem fallback (Cloudflare Workers, Vercel read-only mounts)
    localFsUnavailable = true;
    return getMemoryDb();
  }
}

async function writeLocalDb(data: LocalDbShape): Promise<void> {
  memoryDb = data;
  if (!canUseNodeFs()) {
    return;
  }
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const filePath = await getLocalDataFilePath();
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tempPath = `${filePath}.${Date.now()}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(data, null, 2), "utf8");
    await fs.rename(tempPath, filePath);
  } catch {
    localFsUnavailable = true;
  }
}

// ---------------------------------------------------------------------------
// Unified Database API
// ---------------------------------------------------------------------------
export async function listBookings(): Promise<BookingRecord[]> {
  if (getTursoConfig()) {
    await ensureTursoSchema();
    const [res] = await tursoPipeline([
      { sql: "SELECT data FROM bookings ORDER BY created_at DESC LIMIT 500" },
    ]);
    const rows = res?.response?.result?.rows ?? [];
    return rows
      .map((row) => {
        const val = row?.[0]?.value;
        if (!val) return null;
        try {
          return JSON.parse(val) as BookingRecord;
        } catch {
          return null;
        }
      })
      .filter((item): item is BookingRecord => Boolean(item));
  }

  if (getUpstashConfig()) {
    const [idxRes] = await upstashPipeline([["ZREVRANGE", UPSTASH_BOOKINGS_INDEX, 0, 499]]);
    const ids = Array.isArray(idxRes?.result) ? (idxRes.result as string[]) : [];
    if (ids.length === 0) return [];
    const [valsRes] = await upstashPipeline([["HMGET", UPSTASH_BOOKINGS_HASH, ...ids]]);
    const rawList = Array.isArray(valsRes?.result) ? (valsRes.result as Array<string | null>) : [];
    return rawList
      .map((raw) => {
        if (!raw) return null;
        try {
          return JSON.parse(raw) as BookingRecord;
        } catch {
          return null;
        }
      })
      .filter((item): item is BookingRecord => Boolean(item));
  }

  if (getMongoConfig()) {
    const result = (await mongoAction("bookings", "find", {
      sort: { createdAt: -1 },
      limit: 500,
    })) as { documents?: BookingRecord[] };
    return result.documents ?? [];
  }

  return withFileLock(async () => {
    const db = await readLocalDb();
    return [...db.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  });
}

export async function getBookingById(id: string): Promise<BookingRecord | null> {
  const cleanId = id.trim().toUpperCase();
  if (!cleanId) return null;

  if (getTursoConfig()) {
    await ensureTursoSchema();
    const [res] = await tursoPipeline([
      { sql: "SELECT data FROM bookings WHERE UPPER(id) = ? LIMIT 1", args: [tursoText(cleanId)] },
    ]);
    const raw = tursoFirstCellText(res);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as BookingRecord;
    } catch {
      return null;
    }
  }

  if (getUpstashConfig()) {
    const [res] = await upstashPipeline([["HGET", UPSTASH_BOOKINGS_HASH, cleanId]]);
    const raw = typeof res?.result === "string" ? res.result : null;
    if (!raw) return null;
    try {
      return JSON.parse(raw) as BookingRecord;
    } catch {
      return null;
    }
  }

  if (getMongoConfig()) {
    const result = (await mongoAction("bookings", "findOne", {
      filter: { id: cleanId },
    })) as { document?: BookingRecord | null };
    return result.document ?? null;
  }

  return withFileLock(async () => {
    const db = await readLocalDb();
    return db.bookings.find((item) => item.id.toUpperCase() === cleanId) ?? null;
  });
}

export async function insertBooking(booking: BookingRecord): Promise<void> {
  if (getTursoConfig()) {
    await ensureTursoSchema();
    await tursoPipeline([
      {
        sql: `INSERT INTO bookings (id, created_at, status, email, phone, tracking_code, data)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [
          tursoText(booking.id),
          tursoText(booking.createdAt),
          tursoText(booking.status),
          tursoText(booking.email.toLowerCase()),
          tursoText(booking.phone),
          tursoText(booking.trackingCode),
          tursoText(JSON.stringify(booking)),
        ],
      },
    ]);
    return;
  }

  if (getUpstashConfig()) {
    const score = Date.parse(booking.createdAt) || Date.now();
    await upstashPipeline([
      ["HSET", UPSTASH_BOOKINGS_HASH, booking.id, JSON.stringify(booking)],
      ["ZADD", UPSTASH_BOOKINGS_INDEX, score, booking.id],
    ]);
    return;
  }

  if (getMongoConfig()) {
    await mongoAction("bookings", "insertOne", { document: booking });
    return;
  }

  await withFileLock(async () => {
    const db = await readLocalDb();
    db.bookings = [booking, ...db.bookings.filter((item) => item.id !== booking.id)].slice(0, 2000);
    await writeLocalDb(db);
  });
}

export async function updateBooking(
  id: string,
  updater: (existing: BookingRecord) => BookingRecord,
): Promise<BookingRecord | null> {
  const existing = await getBookingById(id);
  if (!existing) return null;
  const updated = updater(existing);

  if (getTursoConfig()) {
    await ensureTursoSchema();
    await tursoPipeline([
      {
        sql: "UPDATE bookings SET status = ?, data = ? WHERE id = ?",
        args: [tursoText(updated.status), tursoText(JSON.stringify(updated)), tursoText(updated.id)],
      },
    ]);
    return updated;
  }

  if (getUpstashConfig()) {
    await upstashPipeline([["HSET", UPSTASH_BOOKINGS_HASH, updated.id, JSON.stringify(updated)]]);
    return updated;
  }

  if (getMongoConfig()) {
    await mongoAction("bookings", "updateOne", {
      filter: { id: updated.id },
      update: { $set: updated },
    });
    return updated;
  }

  return withFileLock(async () => {
    const db = await readLocalDb();
    db.bookings = db.bookings.map((item) => (item.id === updated.id ? updated : item));
    await writeLocalDb(db);
    return updated;
  });
}

export async function deleteBooking(id: string): Promise<boolean> {
  const cleanId = id.trim().toUpperCase();
  if (!cleanId) return false;

  if (getTursoConfig()) {
    await ensureTursoSchema();
    await tursoPipeline([
      { sql: "DELETE FROM bookings WHERE UPPER(id) = ?", args: [tursoText(cleanId)] },
    ]);
    return true;
  }

  if (getUpstashConfig()) {
    await upstashPipeline([
      ["HDEL", UPSTASH_BOOKINGS_HASH, cleanId],
      ["ZREM", UPSTASH_BOOKINGS_INDEX, cleanId],
    ]);
    return true;
  }

  if (getMongoConfig()) {
    await mongoAction("bookings", "deleteOne", { filter: { id: cleanId } });
    return true;
  }

  return withFileLock(async () => {
    const db = await readLocalDb();
    const before = db.bookings.length;
    db.bookings = db.bookings.filter((item) => item.id.toUpperCase() !== cleanId);
    if (db.bookings.length === before) return false;
    await writeLocalDb(db);
    return true;
  });
}

export async function getAdminSettings(): Promise<StoredAdminSettings> {
  const base = defaultSettings();

  if (getTursoConfig()) {
    await ensureTursoSchema();
    const [res] = await tursoPipeline([
      { sql: "SELECT value FROM kv_settings WHERE key = ? LIMIT 1", args: [tursoText(SETTINGS_KEY)] },
    ]);
    const raw = tursoFirstCellText(res);
    if (!raw) return base;
    try {
      return { ...base, ...(JSON.parse(raw) as Partial<StoredAdminSettings>) };
    } catch {
      return base;
    }
  }

  if (getUpstashConfig()) {
    const [res] = await upstashPipeline([["GET", UPSTASH_SETTINGS_KEY]]);
    const raw = typeof res?.result === "string" ? res.result : null;
    if (!raw) return base;
    try {
      return { ...base, ...(JSON.parse(raw) as Partial<StoredAdminSettings>) };
    } catch {
      return base;
    }
  }

  if (getMongoConfig()) {
    const result = (await mongoAction("settings", "findOne", {
      filter: { key: SETTINGS_KEY },
    })) as { document?: { value?: StoredAdminSettings } | null };
    return { ...base, ...(result.document?.value ?? {}) };
  }

  return withFileLock(async () => {
    const db = await readLocalDb();
    return { ...base, ...db.settings };
  });
}

export async function saveAdminSettings(next: StoredAdminSettings): Promise<void> {
  const payload: StoredAdminSettings = {
    ...next,
    notificationEmails: normalizeEmailList(next.notificationEmails),
    updatedAt: new Date().toISOString(),
  };

  if (getTursoConfig()) {
    await ensureTursoSchema();
    await tursoPipeline([
      {
        sql: `INSERT INTO kv_settings (key, value) VALUES (?, ?)
              ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        args: [tursoText(SETTINGS_KEY), tursoText(JSON.stringify(payload))],
      },
    ]);
    return;
  }

  if (getUpstashConfig()) {
    await upstashPipeline([["SET", UPSTASH_SETTINGS_KEY, JSON.stringify(payload)]]);
    return;
  }

  if (getMongoConfig()) {
    await mongoAction("settings", "updateOne", {
      filter: { key: SETTINGS_KEY },
      update: { $set: { key: SETTINGS_KEY, value: payload } },
      upsert: true,
    });
    return;
  }

  await withFileLock(async () => {
    const db = await readLocalDb();
    db.settings = payload;
    await writeLocalDb(db);
  });
}

// ---------------------------------------------------------------------------
// Customer Inquiries API
// ---------------------------------------------------------------------------
export async function listInquiries(): Promise<InquiryRecord[]> {
  if (getTursoConfig()) {
    await ensureTursoSchema();
    const [res] = await tursoPipeline([
      { sql: "SELECT data FROM inquiries ORDER BY created_at DESC LIMIT 500" },
    ]);
    const rows = res?.response?.result?.rows ?? [];
    return rows
      .map((row) => {
        const val = row?.[0]?.value;
        if (!val) return null;
        try {
          return JSON.parse(val) as InquiryRecord;
        } catch {
          return null;
        }
      })
      .filter((item): item is InquiryRecord => Boolean(item));
  }

  if (getUpstashConfig()) {
    const [idxRes] = await upstashPipeline([["ZREVRANGE", UPSTASH_INQUIRIES_INDEX, 0, 499]]);
    const ids = Array.isArray(idxRes?.result) ? (idxRes.result as string[]) : [];
    if (ids.length === 0) return [];
    const [valsRes] = await upstashPipeline([["HMGET", UPSTASH_INQUIRIES_HASH, ...ids]]);
    const rawList = Array.isArray(valsRes?.result) ? (valsRes.result as Array<string | null>) : [];
    return rawList
      .map((raw) => {
        if (!raw) return null;
        try {
          return JSON.parse(raw) as InquiryRecord;
        } catch {
          return null;
        }
      })
      .filter((item): item is InquiryRecord => Boolean(item));
  }

  return withFileLock(async () => {
    const db = await readLocalDb();
    return [...db.inquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  });
}

export async function getInquiryById(id: string): Promise<InquiryRecord | null> {
  const cleanId = id.trim().toUpperCase();
  if (!cleanId) return null;

  if (getTursoConfig()) {
    await ensureTursoSchema();
    const [res] = await tursoPipeline([
      { sql: "SELECT data FROM inquiries WHERE UPPER(id) = ? LIMIT 1", args: [tursoText(cleanId)] },
    ]);
    const raw = tursoFirstCellText(res);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as InquiryRecord;
    } catch {
      return null;
    }
  }

  if (getUpstashConfig()) {
    const [res] = await upstashPipeline([["HGET", UPSTASH_INQUIRIES_HASH, cleanId]]);
    const raw = typeof res?.result === "string" ? res.result : null;
    if (!raw) return null;
    try {
      return JSON.parse(raw) as InquiryRecord;
    } catch {
      return null;
    }
  }

  return withFileLock(async () => {
    const db = await readLocalDb();
    return db.inquiries.find((item) => item.id.toUpperCase() === cleanId) ?? null;
  });
}

export async function insertInquiry(inquiry: InquiryRecord): Promise<void> {
  if (getTursoConfig()) {
    await ensureTursoSchema();
    await tursoPipeline([
      {
        sql: "INSERT INTO inquiries (id, created_at, data) VALUES (?, ?, ?)",
        args: [tursoText(inquiry.id), tursoText(inquiry.createdAt), tursoText(JSON.stringify(inquiry))],
      },
    ]);
    return;
  }

  if (getUpstashConfig()) {
    const score = Date.parse(inquiry.createdAt) || Date.now();
    await upstashPipeline([
      ["HSET", UPSTASH_INQUIRIES_HASH, inquiry.id, JSON.stringify(inquiry)],
      ["ZADD", UPSTASH_INQUIRIES_INDEX, score, inquiry.id],
    ]);
    return;
  }

  await withFileLock(async () => {
    const db = await readLocalDb();
    db.inquiries = [inquiry, ...db.inquiries.filter((item) => item.id !== inquiry.id)].slice(0, 1000);
    await writeLocalDb(db);
  });
}

export async function updateInquiry(
  id: string,
  updater: (existing: InquiryRecord) => InquiryRecord,
): Promise<InquiryRecord | null> {
  const existing = await getInquiryById(id);
  if (!existing) return null;
  const updated = updater(existing);

  if (getTursoConfig()) {
    await ensureTursoSchema();
    await tursoPipeline([
      {
        sql: "UPDATE inquiries SET data = ? WHERE id = ?",
        args: [tursoText(JSON.stringify(updated)), tursoText(updated.id)],
      },
    ]);
    return updated;
  }

  if (getUpstashConfig()) {
    await upstashPipeline([["HSET", UPSTASH_INQUIRIES_HASH, updated.id, JSON.stringify(updated)]]);
    return updated;
  }

  return withFileLock(async () => {
    const db = await readLocalDb();
    db.inquiries = db.inquiries.map((item) => (item.id === updated.id ? updated : item));
    await writeLocalDb(db);
    return updated;
  });
}

export async function deleteInquiry(id: string): Promise<boolean> {
  const cleanId = id.trim().toUpperCase();
  if (!cleanId) return false;

  if (getTursoConfig()) {
    await ensureTursoSchema();
    await tursoPipeline([
      { sql: "DELETE FROM inquiries WHERE UPPER(id) = ?", args: [tursoText(cleanId)] },
    ]);
    return true;
  }

  if (getUpstashConfig()) {
    await upstashPipeline([
      ["HDEL", UPSTASH_INQUIRIES_HASH, cleanId],
      ["ZREM", UPSTASH_INQUIRIES_INDEX, cleanId],
    ]);
    return true;
  }

  return withFileLock(async () => {
    const db = await readLocalDb();
    const before = db.inquiries.length;
    db.inquiries = db.inquiries.filter((item) => item.id.toUpperCase() !== cleanId);
    if (db.inquiries.length === before) return false;
    await writeLocalDb(db);
    return true;
  });
}
