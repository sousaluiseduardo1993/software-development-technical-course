import type { ApiRequestOptions, HttpHeaders } from "@/types/api/common";

export type HttpDownloadOptions = {
  filename?: string;
  headers?: HttpHeaders;
  auth?: boolean;
  signal?: AbortSignal;
};

export type HttpDownloadResult = {
  filename: string;
  contentType: string;
};

export type HttpAdapterConfig = {
  baseUrl: string;
  timeoutMs?: number;
};

export type HttpAdapterRequestOptions<TBody = unknown> = ApiRequestOptions<TBody>;

export type HttpAdapter = {
  request: <TResponse = unknown, TBody = unknown>(
    resource: string,
    options?: HttpAdapterRequestOptions<TBody>
  ) => Promise<TResponse>;
  download: (resource: string, options?: HttpDownloadOptions) => Promise<HttpDownloadResult>;
};
