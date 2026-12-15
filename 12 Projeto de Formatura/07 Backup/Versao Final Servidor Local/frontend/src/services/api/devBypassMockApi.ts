import { ApiError } from "@/services/api/adapters/httpAdapter";
import { handleAccount } from "@/services/api/devBypassMock/accountDomain";
import { handleAdmin } from "@/services/api/devBypassMock/adminDomain";
import { handleAuth } from "@/services/api/devBypassMock/authDomain";
import {
  DEV_BYPASS_ENABLED,
  parseResource,
} from "@/services/api/devBypassMock/context";
import {
  buildDownloadContent,
  triggerBrowserDownload,
} from "@/services/api/devBypassMock/downloadDomain";
import { handleCrudCollection } from "@/services/api/devBypassMock/entitiesDomain";
import { handleHydration } from "@/services/api/devBypassMock/hydrationDomain";
import { handleNotifications } from "@/services/api/devBypassMock/notificationsDomain";
import { listDevBypassContractHints } from "@/services/api/devBypassMockContracts";
import type { ApiRequestOptions, HttpDownloadOptions, HttpDownloadResult } from "@/types/api";

type DomainHandler = {
  domain: string;
  run: () => unknown | null;
};

function buildDomainHandlerPipeline<TBody>(
  path: string,
  method: string,
  query: URLSearchParams,
  body: TBody | null,
  options: ApiRequestOptions<TBody>
): DomainHandler[] {
  return [
    { domain: "auth", run: () => handleAuth(path, method, body) },
    { domain: "entities", run: () => handleCrudCollection(path, method, body) },
    { domain: "notifications", run: () => handleNotifications(path, method, query) },
    { domain: "hydration", run: () => handleHydration(path, method, body) },
    { domain: "admin", run: () => handleAdmin(path, method, query, body, options) },
    { domain: "account", run: () => handleAccount(path, method, body) },
  ];
}

function buildUnsupportedEndpointMessage(method: string, path: string): string {
  const hints = listDevBypassContractHints().slice(0, 8).join(" | ");
  return `Endpoint local nao suportado: ${method} ${path}. Contratos: ${hints}`;
}

export function isDevBypassMockEnabled() {
  return DEV_BYPASS_ENABLED;
}

export async function devBypassRequest<TResponse = unknown, TBody = unknown>(
  resource: string,
  options: ApiRequestOptions<TBody> = {}
): Promise<TResponse> {
  if (options.signal?.aborted) {
    throw new ApiError("Requisicao cancelada.", 499, "ABORTED");
  }

  const method = String(options.method || "GET").toUpperCase();
  const body = options.body ?? null;
  const parsed = parseResource(resource);
  const { path, query } = parsed;

  const handlers = buildDomainHandlerPipeline(path, method, query, body, options);
  for (const handler of handlers) {
    const result = handler.run();
    if (result !== null) return result as TResponse;
  }

  throw new ApiError(buildUnsupportedEndpointMessage(method, path), 404, "NOT_FOUND");
}

export async function devBypassDownload(
  resource: string,
  options: HttpDownloadOptions = {}
): Promise<HttpDownloadResult> {
  if (options.signal?.aborted) {
    throw new ApiError("Download cancelado.", 499, "ABORTED");
  }

  const parsed = parseResource(resource);
  const { path, query } = parsed;
  const content = buildDownloadContent(path, query);
  const filename = options.filename || content.filename;
  triggerBrowserDownload(filename, content.contentType, content.content);
  return { filename, contentType: content.contentType };
}
