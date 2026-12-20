const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

export function uid(prefix = "id"): string {
  const raw =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${raw}`;
}

/** Parses YYYY-MM-DD or YYYY-MM-DDTHH:mm as local time. */
export function parseLocalDate(value: string): Date {
  const [datePart, timePart] = value.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  let hh = 0;
  let mm = 0;
  if (timePart) {
    const [h, min] = timePart.split(":").map(Number);
    hh = h || 0;
    mm = min || 0;
  }
  return new Date(y, (m || 1) - 1, d || 1, hh, mm, 0, 0);
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function toLocalDateTime(d: Date): string {
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${toISODate(d)}T${hh}:${mm}`;
}

export function addDays(d: Date, n: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
}

export function addMonths(d: Date, n: number): Date {
  const copy = new Date(d);
  copy.setDate(1);
  copy.setMonth(copy.getMonth() + n);
  return copy;
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Monday-first start of week. */
export function startOfWeek(d: Date): Date {
  const base = startOfDay(d);
  const day = base.getDay(); // 0 Sun … 6 Sat
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(base, diff);
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function daysBetween(from: Date, to: Date): number {
  const a = startOfDay(from).getTime();
  const b = startOfDay(to).getTime();
  return Math.round((b - a) / 86_400_000);
}

export function fmtDay(value: string | Date, opts?: { short?: boolean }): string {
  const d = typeof value === "string" ? parseLocalDate(value) : value;
  const base = `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
  return opts?.short ? base : `${base}, ${d.getFullYear()}`;
}

export function fmtDaySmart(value: string | Date, now: Date = new Date()): string {
  const d = typeof value === "string" ? parseLocalDate(value) : value;
  const diff = daysBetween(now, d);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return `${fmtDay(d, { short: Math.abs(diff) < 300 })}`;
}

export function fmtWeekday(value: string | Date, style: "short" | "long" = "short"): string {
  const d = typeof value === "string" ? parseLocalDate(value) : value;
  return d.toLocaleDateString("en-US", { weekday: style });
}

export function fmtTime(value: string | Date): string {
  const d = typeof value === "string" ? parseLocalDate(value) : value;
  return d
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    .replace(/\u202f/g, " ");
}

export function fmtDateTime(value: string | Date): string {
  const d = typeof value === "string" ? parseLocalDate(value) : value;
  return `${fmtDaySmart(d)}, ${fmtTime(d)}`;
}

export function monthKey(value: string | Date): string {
  const d = typeof value === "string" ? parseLocalDate(value) : value;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function monthShort(key: string): string {
  const m = key.split("-").map(Number)[1];
  return MONTHS_SHORT[(m || 1) - 1] ?? "";
}

export function monthLong(key: string): string {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  AED: "AED ",
  EGP: "E£",
};

export function fmtMoney(
  amount: number,
  currency = "USD",
  opts?: { cents?: boolean; compact?: boolean; sign?: boolean },
): string {
  const abs = Math.abs(amount);
  const symbol = CURRENCY_SYMBOLS[currency] ?? "$";
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: opts?.cents ? 2 : 0,
    maximumFractionDigits: opts?.cents ? 2 : 0,
  });
  const sign = amount < 0 ? "−" : opts?.sign ? "+" : "";
  return `${sign}${symbol}${formatted}`;
}

/** Splits $12,480.50 into { whole: "$12,480", cents: "50" } for the serif-style stat display. */
export function moneyParts(amount: number, currency = "USD"): { whole: string; cents: string } {
  const abs = Math.abs(amount);
  const whole = fmtMoney(Math.floor(abs), currency);
  const cents = String(Math.round((abs - Math.floor(abs)) * 100)).padStart(2, "0");
  return { whole, cents };
}

export function fmtHours(hours: number): string {
  const rounded = Math.round(hours * 10) / 10;
  if (Number.isInteger(rounded)) return `${rounded}h`;
  return `${rounded.toFixed(1)}h`;
}

export function fmtDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

/** Returns percent change rounded to integer, or null when there is no base. */
export function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 100);
}

export function timeAgo(iso: string, now: Date = new Date()): string {
  const then = new Date(iso);
  const diff = Math.max(0, now.getTime() - then.getTime());
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

/** Deterministic 32-bit hash for seeded generation. */
export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateApiKey(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `lng_live_${hex}`;
}

export function downloadText(filename: string, text: string, mime = "application/json"): void {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
