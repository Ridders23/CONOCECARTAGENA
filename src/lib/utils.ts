import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function sanitizeTextInput(value: string) {
  return value
    .normalize("NFC")
    .replace(/\u0000/g, "")
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\uFFFD/g, "")
}

export function sanitizePayload<T>(value: T): T {
  if (typeof value === "string") {
    return sanitizeTextInput(value) as T
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizePayload(item)) as T
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, sanitizePayload(item)])
    ) as T
  }

  return value
}
