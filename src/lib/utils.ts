import { type ClassValue, clsx } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function formatDate(date: string | Date) {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

const DAY_LABELS: Record<string, string> = {
  MON: "Mon",
  TUE: "Tue",
  WED: "Wed",
  THU: "Thu",
  FRI: "Fri",
  SAT: "Sat",
  SUN: "Sun",
};

export function formatDays(days?: string | null) {
  if (!days) return "TBA";
  return days
    .split(",")
    .map((d) => DAY_LABELS[d.trim()] ?? d.trim())
    .join(" / ");
}

export function formatTimeRange(start?: string | null, end?: string | null) {
  if (!start || !end) return "TBA";
  return `${start} – ${end}`;
}
