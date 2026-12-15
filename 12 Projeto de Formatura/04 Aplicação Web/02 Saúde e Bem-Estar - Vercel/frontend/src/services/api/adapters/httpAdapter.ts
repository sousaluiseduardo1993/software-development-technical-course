import type {
  ApiEnvelope,
  ApiErrorPayload,
  HttpAdapter,
  HttpAdapterConfig,
  HttpAdapterRequestOptions,
  HttpDownloadOptions,
  HttpDownloadResult,
  HttpHeaders,
} from "@/types/api";

export class ApiError extends Error {
  status: number;
  code: string;
  details: unknown;

  constructor(message: string, status = 500, code = "INTERNAL_ERROR", details: unknown = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function toAbsoluteUrl(baseUrl: string, resource: string): string {
  if (/^https?:\/\//i.test(resource)) return resource;
  const normalizedResource = String(resource || "").startsWith("/")
    ? resource
    : `/${String(resource || "")}`;
  return `${baseUrl}${normalizedResource}`;
}

function normalizeBody(body: unknown, headers: HttpHeaders): BodyInit | undefined {
  if (body == null) return undefined;
  if (body instanceof FormData || body instanceof Blob || typeof body === "string") {
    return body;
  }

  if (!headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  return JSON.stringify(body);
}

async function parseResponse(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") || "";
  if (response.status === 204) return null;
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}

function normalizeErrorPayload(payload: unknown, fallbackMessage: string): ApiErrorPayload {
  if (payload == null) {
    return { message: fallbackMessage, code: "REQUEST_FAILED", details: null };
  }

  if (typeof payload === "string") {
    return {
      message: payload || fallbackMessage,
      code: "REQUEST_FAILED",
      details: null,
    };
  }

  if (typeof payload !== "object") {
    return { message: fallbackMessage, code: "REQUEST_FAILED", details: payload };
  }

  const source = payload as {
    erro?: {
      mensagem?: unknown;
      codigo?: unknown;
      detalhes?: unknown;
    };
    mensagem?: unknown;
    message?: unknown;
    codigo?: unknown;
    code?: unknown;
    detalhes?: unknown;
    details?: unknown;
  };

  return {
    message:
      (typeof source.erro?.mensagem === "string" && source.erro.mensagem) ||
      (typeof source.mensagem === "string" && source.mensagem) ||
      (typeof source.message === "string" && source.message) ||
      fallbackMessage,
    code:
      (typeof source.erro?.codigo === "string" && source.erro.codigo) ||
      (typeof source.codigo === "string" && source.codigo) ||
      (typeof source.code === "string" && source.code) ||
      "REQUEST_FAILED",
    details: source.erro?.detalhes ?? source.detalhes ?? source.details ?? payload,
  };
}

function parseDownloadFilename(response: Response, fallbackName: string): string {
  const disposition = response.headers.get("content-disposition") || "";
  const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^";]+)/i);
  const rawName = match?.[1];
  if (!rawName) return fallbackName;
  return decodeURIComponent(rawName.replace(/"/g, "").trim());
}

function isApiEnvelope(payload: unknown): payload is ApiEnvelope<unknown> {
  if (!payload || typeof payload !== "object") return false;
  return "sucesso" in payload && "dados" in payload;
}

type AbortControllerBundle = {
  controller: AbortController;
  cleanup: () => void;
  wasTimeout: () => boolean;
  wasAborted: () => boolean;
};

function createAbortControllerBundle(timeoutMs: number, externalSignal?: AbortSignal): AbortControllerBundle {
  const controller = new AbortController();
  let timeoutTriggered = false;

  const timeout = window.setTimeout(() => {
    timeoutTriggered = true;
    controller.abort();
  }, timeoutMs);

  const externalAbortHandler = () => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      externalAbortHandler();
    } else {
      externalSignal.addEventListener("abort", externalAbortHandler, { once: true });
    }
  }

  return {
    controller,
    cleanup: () => {
      window.clearTimeout(timeout);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", externalAbortHandler);
      }
    },
    wasTimeout: () => timeoutTriggered,
    wasAborted: () => controller.signal.aborted,
  };
}

export function createHttpAdapter({ baseUrl, timeoutMs = 15000 }: HttpAdapterConfig): HttpAdapter {
  if (!baseUrl) {
    throw new ApiError("A URL base da API e obrigatoria.", 500, "CONFIG_ERROR");
  }

  async function request<TResponse = unknown, TBody = unknown>(
    resource: string,
    options: HttpAdapterRequestOptions<TBody> = {}
  ): Promise<TResponse> {
    const method = String(options.method || "GET").toUpperCase();
    const headers: HttpHeaders = {
      Accept: "application/json",
      ...(options.headers || {}),
    };

    const abortBundle = createAbortControllerBundle(timeoutMs, options.signal);

    try {
      const normalizedBody = normalizeBody(options.body, headers);
      const requestInit: RequestInit = {
        method,
        headers,
        credentials: "include",
        signal: abortBundle.controller.signal,
        ...(normalizedBody !== undefined ? { body: normalizedBody } : {}),
      };

      const response = await fetch(toAbsoluteUrl(baseUrl, resource), requestInit);

      const payload = await parseResponse(response);
      if (!response.ok) {
        const fallbackMessage = `Falha na requisicao com status ${response.status}.`;
        const normalized = normalizeErrorPayload(payload, fallbackMessage);
        throw new ApiError(
          normalized.message,
          response.status,
          normalized.code,
          normalized.details
        );
      }

      if (isApiEnvelope(payload) && payload.sucesso === true) {
        return payload.dados as TResponse;
      }

      return payload as TResponse;
    } catch (error) {
      if (abortBundle.wasTimeout()) {
        throw new ApiError("Tempo limite da requisicao excedido.", 408, "TIMEOUT");
      }
      if (abortBundle.wasAborted() || (error instanceof DOMException && error.name === "AbortError")) {
        throw new ApiError("Requisicao cancelada.", 499, "ABORTED");
      }
      if (error instanceof ApiError) throw error;

      throw new ApiError(
        "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.",
        503,
        "NETWORK_ERROR"
      );
    } finally {
      abortBundle.cleanup();
    }
  }

  async function download(
    resource: string,
    options: HttpDownloadOptions = {}
  ): Promise<HttpDownloadResult> {
    const abortBundle = createAbortControllerBundle(timeoutMs, options.signal);

    try {
      const response = await fetch(toAbsoluteUrl(baseUrl, resource), {
        method: "GET",
        headers: options.headers || {},
        credentials: "include",
        signal: abortBundle.controller.signal,
      });

      if (!response.ok) {
        let payload: unknown = null;
        try {
          payload = await parseResponse(response);
        } catch {
          payload = null;
        }
        const normalized = normalizeErrorPayload(
          payload,
          `Falha no download com status ${response.status}.`
        );
        throw new ApiError(normalized.message, response.status, normalized.code, normalized.details);
      }

      const blob = await response.blob();
      const filename = parseDownloadFilename(response, options.filename || "download");
      const contentType =
        response.headers.get("content-type") || blob.type || "application/octet-stream";
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);

      return { filename, contentType };
    } catch (error) {
      if (abortBundle.wasTimeout()) {
        throw new ApiError("Tempo limite do download excedido.", 408, "TIMEOUT");
      }
      if (abortBundle.wasAborted() || (error instanceof DOMException && error.name === "AbortError")) {
        throw new ApiError("Download cancelado.", 499, "ABORTED");
      }
      if (error instanceof ApiError) throw error;

      throw new ApiError(
        "Não foi possível conectar ao servidor para baixar o arquivo. Tente novamente.",
        503,
        "NETWORK_ERROR"
      );
    } finally {
      abortBundle.cleanup();
    }
  }

  return { request, download };
}
