import { ApiError, createHttpAdapter } from "@/services/api/adapters/httpAdapter";
import {
  devBypassDownload,
  devBypassRequest,
  isDevBypassMockEnabled,
} from "@/services/api/devBypassMockApi";
import { normalizeApiError } from "@/services/api/errorNormalizer";
import { getRuntimeConfig } from "@/services/config/runtime";
import { reportError } from "@/services/telemetry";
import type {
  ApiRequestOptions,
  HttpAdapter,
  HttpDownloadResult,
  HttpHeaders,
  SafeApiResult,
} from "@/types/api";

type UnauthorizedHandler = (error: ApiError) => void;

let authToken = "";
let unauthorizedHandler: UnauthorizedHandler | null = null;
let adapterPromise: Promise<HttpAdapter> | null = null;

async function getAdapter(): Promise<HttpAdapter> {
  if (adapterPromise) return adapterPromise;

  const config = getRuntimeConfig();
  adapterPromise = Promise.resolve(
    createHttpAdapter({
      baseUrl: config.apiBaseUrl,
      timeoutMs: config.apiTimeoutMs,
    })
  );

  return adapterPromise;
}

function handleUnauthorized(error: unknown, options: ApiRequestOptions = {}) {
  if (options.auth === false) return;
  if (!(error instanceof ApiError) || error.status !== 401) return;
  if (typeof unauthorizedHandler === "function") {
    unauthorizedHandler(error);
  }
}

export const apiClient = {
  setToken(token: string) {
    authToken = token || "";
  },

  getToken() {
    return authToken;
  },

  onUnauthorized(handler: UnauthorizedHandler) {
    unauthorizedHandler = handler;
    return () => {
      if (unauthorizedHandler === handler) unauthorizedHandler = null;
    };
  },

  reset() {
    authToken = "";
    unauthorizedHandler = null;
    adapterPromise = null;
  },

  async request<TResponse = unknown, TBody = unknown>(
    resource: string,
    options: ApiRequestOptions<TBody> = {}
  ): Promise<TResponse> {
    const result = await apiClient.safeRequest<TResponse, TBody>(resource, options);
    if (result.error) {
      throw new ApiError(
        result.error,
        Number(result.status || 500),
        String(result.code || "CLIENT_REQUEST_FAILED")
      );
    }
    return result.data as TResponse;
  },

  async safeRequest<TResponse = unknown, TBody = unknown>(
    resource: string,
    options: ApiRequestOptions<TBody> = {}
  ): Promise<SafeApiResult<TResponse>> {
    const headers: HttpHeaders = {
      ...(options.headers || {}),
    };

    if (isDevBypassMockEnabled()) {
      try {
        const data = await devBypassRequest<TResponse, TBody>(resource, {
          ...options,
          headers,
        });
        return { data };
      } catch (error) {
        const normalizedError = normalizeApiError(
          error,
          "Falha na requisicao do cliente.",
          "CLIENT_REQUEST_FAILED"
        );
        return {
          error: normalizedError.message,
          code: normalizedError.code,
          status: normalizedError.status,
        };
      }
    }

    if (options.auth !== false && authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    try {
      const adapter = await getAdapter();
      const data = await adapter.request<TResponse, TBody>(resource, {
        ...options,
        headers,
      });
      return { data };
    } catch (error) {
      handleUnauthorized(error, options);
      reportError(error, {
        source: "apiClient.safeRequest",
        resource,
        method: String(options.method || "GET").toUpperCase(),
        auth: options.auth !== false,
      });
      const normalizedError = normalizeApiError(
        error,
        "Falha na requisicao do cliente.",
        "CLIENT_REQUEST_FAILED"
      );
      return {
        error: normalizedError.message,
        code: normalizedError.code,
        status: normalizedError.status,
      };
    }
  },

  async download(resource: string, filename = "download.txt", options: { signal?: AbortSignal } = {}) {
    const result = await apiClient.safeDownload(resource, filename, options);
    if (result.error) {
      throw new ApiError(
        result.error,
        Number(result.status || 500),
        String(result.code || "CLIENT_DOWNLOAD_FAILED")
      );
    }

    return result.data as HttpDownloadResult;
  },

  async safeDownload(
    resource: string,
    filename = "download.txt",
    options: { signal?: AbortSignal } = {}
  ): Promise<SafeApiResult<HttpDownloadResult>> {
    const headers: HttpHeaders = {};

    if (isDevBypassMockEnabled()) {
      try {
        const data = await devBypassDownload(resource, { filename, headers });
        return { data };
      } catch (error) {
        const normalizedError = normalizeApiError(
          error,
          "Falha no download do cliente.",
          "CLIENT_DOWNLOAD_FAILED"
        );
        return {
          error: normalizedError.message,
          code: normalizedError.code,
          status: normalizedError.status,
        };
      }
    }

    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    try {
      const adapter = await getAdapter();
      const data = await adapter.download(resource, {
        filename,
        headers,
        ...(options.signal ? { signal: options.signal } : {}),
      });
      return { data };
    } catch (error) {
      handleUnauthorized(error);
      reportError(error, {
        source: "apiClient.safeDownload",
        resource,
        filename,
      });
      const normalizedError = normalizeApiError(
        error,
        "Falha no download do cliente.",
        "CLIENT_DOWNLOAD_FAILED"
      );
      return {
        error: normalizedError.message,
        code: normalizedError.code,
        status: normalizedError.status,
      };
    }
  },
};

export { ApiError };
