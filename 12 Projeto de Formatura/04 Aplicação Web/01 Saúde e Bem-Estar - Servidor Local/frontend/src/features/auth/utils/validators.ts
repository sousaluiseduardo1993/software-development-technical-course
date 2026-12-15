import { APP_CONFIG } from "@/shared/constants/appConfig";

export function isEmail(value: unknown): boolean {
  return /^\S+@\S+\.\S+$/.test(String(value || "").trim());
}

export function isRequired(value: unknown): boolean {
  return String(value || "").trim().length > 0;
}

export function hasMinLength(value: unknown, min = APP_CONFIG.passwordMinLength): boolean {
  return String(value || "").length >= min;
}

export function passwordsMatch(a: unknown, b: unknown): boolean {
  return String(a || "") === String(b || "");
}

export function isPositiveInteger(value: unknown): boolean {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}
