import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Parse a date string in format "YYYY-MM-DD HH:MM" or ISO format
 * Returns Date object or null if invalid
 */
export function parseDateTime(dateStr: string): Date | null {
  if (!dateStr) return null;

  try {
    // Handle format "YYYY-MM-DD HH:MM"
    if (dateStr.includes(" ") && dateStr.includes("-")) {
      const [datePart, timePart] = dateStr.split(" ");
      if (datePart && timePart) {
        const [year, month, day] = datePart.split("-").map(Number);
        const [hours, minutes] = timePart.split(":").map(Number);
        if (year && month !== undefined && day && hours !== undefined && minutes !== undefined) {
          const date = new Date(year, month - 1, day, hours, minutes);
          if (!isNaN(date.getTime())) {
            return date;
          }
        }
      }
    }

    // Handle ISO format
    const date = new Date(dateStr);
    if (!isNaN(date.getTime())) {
      return date;
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Format a Date object or date string into a readable format
 */
export function formatDate(date: Date | string): string {
  if (typeof date === "string") {
    const parsed = parseDateTime(date);
    if (!parsed) return date;
    date = parsed;
  }

  if (!(date instanceof Date) || isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Calculate the difference in minutes between two dates
 * Returns positive number if date2 is after date1
 */
export function diffMinutes(date1: Date, date2: Date): number {
  const diffMs = date2.getTime() - date1.getTime();
  return Math.floor(diffMs / (1000 * 60));
}

/**
 * Format a date in a compact relative format (e.g., "2h ago", "3d ago")
 */
export function formatRelativeDate(date: Date | string): string {
  const parsed = typeof date === "string" ? parseDateTime(date) : date;
  if (!parsed) return "Unknown";

  const now = new Date();
  const diffMs = now.getTime() - parsed.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}

/**
 * Check if a date is today
 */
export function isToday(date: Date | string): boolean {
  const parsed = typeof date === "string" ? parseDateTime(date) : date;
  if (!parsed) return false;

  const today = new Date();
  return (
    parsed.getDate() === today.getDate() &&
    parsed.getMonth() === today.getMonth() &&
    parsed.getFullYear() === today.getFullYear()
  );
}

/**
 * Check if a date is in the past
 */
export function isPast(date: Date | string): boolean {
  const parsed = typeof date === "string" ? parseDateTime(date) : date;
  if (!parsed) return false;
  return parsed < new Date();
}

/**
 * Check if a date is in the future
 */
export function isFuture(date: Date | string): boolean {
  const parsed = typeof date === "string" ? parseDateTime(date) : date;
  if (!parsed) return false;
  return parsed > new Date();
}

/**
 * Format a date for display in a specific format
 */
export function formatDateCustom(
  date: Date | string,
  format: "short" | "medium" | "long" | "time" = "medium",
): string {
  const parsed = typeof date === "string" ? parseDateTime(date) : date;
  if (!parsed) return "Invalid date";

  const options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };

  switch (format) {
    case "short":
      return parsed.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    case "long":
      return parsed.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
    case "time":
      return parsed.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    case "medium":
    default:
      return parsed.toLocaleString("en-IN", options);
  }
}

/**
 * Get the start of the day for a date
 */
export function startOfDay(date: Date | string): Date {
  const parsed = typeof date === "string" ? parseDateTime(date) : date;
  if (!parsed) return new Date();
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

/**
 * Get the end of the day for a date
 */
export function endOfDay(date: Date | string): Date {
  const parsed = typeof date === "string" ? parseDateTime(date) : date;
  if (!parsed) return new Date();
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 23, 59, 59, 999);
}

/**
 * Add days to a date
 */
export function addDays(date: Date | string, days: number): Date {
  const parsed = typeof date === "string" ? parseDateTime(date) : date;
  if (!parsed) return new Date();
  const result = new Date(parsed);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Format duration in minutes to human readable string
 */
export function formatDuration(minutes: number): string {
  if (minutes < 0) return "0m";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;
  if (remainingMins === 0) return `${hours}h`;
  return `${hours}h ${remainingMins}m`;
}

/**
 * Truncate text to a maximum length with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

/**
 * Generate a random ID
 */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/**
 * Debounce a function call
 */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number,
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return function (...args: Parameters<T>) {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      fn(...args);
      timeoutId = null;
    }, delay);
  };
}

/**
 * Throttle a function call
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number,
): (...args: Parameters<T>) => void {
  let inThrottle = false;

  return function (...args: Parameters<T>) {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * Group an array by a key
 */
export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce(
    (acc, item) => {
      const groupKey = String(item[key]);
      if (!acc[groupKey]) {
        acc[groupKey] = [];
      }
      acc[groupKey].push(item);
      return acc;
    },
    {} as Record<string, T[]>,
  );
}

/**
 * Sort an array by a key
 */
export function sortBy<T>(array: T[], key: keyof T, order: "asc" | "desc" = "asc"): T[] {
  const sorted = [...array];
  sorted.sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];
    if (aVal < bVal) return order === "asc" ? -1 : 1;
    if (aVal > bVal) return order === "asc" ? 1 : -1;
    return 0;
  });
  return sorted;
}

/**
 * Check if a string is a valid email
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Check if a string is a valid phone number (Indian)
 */
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^[6-9]\d{9}$/;
  return phoneRegex.test(phone);
}

/**
 * Check if a string is a valid PAN (Indian)
 */
export function isValidPAN(pan: string): boolean {
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
  return panRegex.test(pan);
}

/**
 * Check if a string is a valid GST (Indian)
 */
export function isValidGST(gst: string): boolean {
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return gstRegex.test(gst);
}

/**
 * Check if a string is a valid Aadhaar (Indian)
 */
export function isValidAadhaar(aadhaar: string): boolean {
  const aadhaarRegex = /^[2-9]{1}[0-9]{11}$/;
  return aadhaarRegex.test(aadhaar);
}
