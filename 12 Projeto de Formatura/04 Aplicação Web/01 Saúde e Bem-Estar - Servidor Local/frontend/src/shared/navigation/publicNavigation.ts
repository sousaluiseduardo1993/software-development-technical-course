import { ROUTES } from "@/shared/navigation/routes";

export const PUBLIC_SECTION_IDS = ["inicio", "alimentacao", "exercicio", "hidrata", "planos"];

const PUBLIC_SECTION_SET = new Set(PUBLIC_SECTION_IDS);

type NavigationState =
  | string
  | {
      from?: {
        pathname?: string;
        search?: string;
        hash?: string;
      } | null;
      pathname?: string;
      search?: string;
      hash?: string;
    }
  | null
  | undefined;

function normalizePathname(pathname: unknown): string {
  const raw = String(pathname || "").trim();
  if (!raw) return ROUTES.landing;
  if (raw === ROUTES.landing) return ROUTES.landing;

  const prefixed = raw.startsWith("/") ? raw : `/${raw}`;
  return prefixed.replace(/\/+$/, "");
}

function normalizeSectionId(value: unknown): string {
  const raw = String(value || "").trim();
  if (!raw) return "";

  const withoutHash = raw.startsWith("#") ? raw.slice(1) : raw;
  let decoded = "";
  try {
    decoded = decodeURIComponent(withoutHash).trim().toLowerCase();
  } catch {
    return "";
  }

  if (!decoded) return "";
  return PUBLIC_SECTION_SET.has(decoded) ? decoded : "";
}

function extractInternalTarget(rawTarget: unknown): string {
  const value = String(rawTarget || "").trim();
  if (!value) return "";
  if (!value.startsWith("/") || value.startsWith("//")) return "";
  return value;
}

function extractTargetFromState(fromState: NavigationState): string {
  if (!fromState) return "";

  if (typeof fromState === "string") {
    return extractInternalTarget(fromState);
  }

  if (typeof fromState !== "object") return "";

  const state =
    fromState.from && typeof fromState.from === "object" ? fromState.from : fromState;
  const pathname = typeof state.pathname === "string" ? state.pathname : "";
  const search = typeof state.search === "string" ? state.search : "";
  const hash = typeof state.hash === "string" ? state.hash : "";

  return extractInternalTarget(`${pathname}${search}${hash}`);
}

export function buildLandingSectionHref(sectionId = "inicio"): string {
  const normalized = normalizeSectionId(sectionId) || "inicio";
  return `${ROUTES.landing}#${normalized}`;
}

export function getLandingSectionFromHash(hash: unknown): string {
  return normalizeSectionId(hash);
}

export function isAppRoute(pathname: unknown): boolean {
  const normalizedPath = normalizePathname(pathname);
  return normalizedPath === ROUTES.appRoot || normalizedPath.startsWith(`${ROUTES.appRoot}/`);
}

export function isPublicRoute(pathname: unknown): boolean {
  return !isAppRoute(pathname);
}

export function resolvePostAuthTarget(fromState: NavigationState): string {
  const target = extractTargetFromState(fromState);
  if (!target) return ROUTES.appHome;

  const splitIndex = target.search(/[?#]/);
  const pathname = splitIndex >= 0 ? target.slice(0, splitIndex) : target;

  if (!isAppRoute(pathname)) return ROUTES.appHome;
  return target;
}

export function scrollToLandingSection(
  sectionId: unknown,
  behavior: ScrollBehavior = "smooth"
): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;

  const normalized = normalizeSectionId(sectionId);
  if (!normalized || normalized === "inicio") {
    window.scrollTo({ top: 0, behavior });
    return normalized === "inicio";
  }

  const target = document.getElementById(normalized);
  if (target) {
    target.scrollIntoView({ behavior, block: "start" });
    return true;
  }

  window.scrollTo({ top: 0, behavior });
  return false;
}
