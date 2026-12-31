import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCompactCount(count: number): string {
  if (count >= 1_000_000) {
    const val = (count / 1_000_000).toFixed(count >= 10_000_000 ? 0 : 1);
    return `${val.replace(/\.0$/, "")}M+`;
  }
  if (count >= 1_000) {
    const val = (count / 1_000).toFixed(count >= 100_000 ? 0 : 1);
    return `${val.replace(/\.0$/, "")}K`;
  }
  return count.toLocaleString("en-US");
}

export function formatUserCount(count: number): string {
  return `${formatCompactCount(count)} users`;
}

export function formatRelativeUpdate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const diffDays = Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 1) return "Today";
  if (diffDays <= 7) return "This week";
  if (diffDays <= 30) return "This month";
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function extractDisplayHost(
  websiteUrl: string | null | undefined,
  fallbackName: string
): string {
  if (!websiteUrl) return fallbackName;
  try {
    const url = new URL(websiteUrl);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return fallbackName;
  }
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function formatDateShort(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
