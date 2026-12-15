import type { Identifier } from "@/types/global/common";
export type { Identifier };

export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"
  | "OPTIONS"
  | "HEAD";

export type HttpHeaders = {
  Accept?: string;
  "Content-Type"?: string;
  Authorization?: string;
  "X-Admin-Step-Up"?: string;
};

export type ApiRequestOptions<TBody = unknown> = {
  method?: HttpMethod;
  body?: TBody;
  headers?: HttpHeaders;
  auth?: boolean;
  signal?: AbortSignal;
};

export type ApiResponse<TData> = {
  data: TData;
  error?: string;
};

export type SafeApiResult<TData> = {
  data?: TData;
  error?: string;
  code?: string;
  status?: number;
};

export type ApiErrorDetailsDto = {
  correlation_id?: string;
  reason?: string;
  source?: string;
};

export type ApiEnvelope<TData> = {
  sucesso: boolean;
  dados: TData;
  mensagem?: string;
  codigo?: string;
  detalhes?: ApiErrorDetailsDto | null;
};

export type ApiPagination = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type ApiPaginatedResponse<TData> = ApiResponse<{
  items: TData[];
  pagination: ApiPagination;
}>;

export type ApiErrorPayload = {
  message: string;
  code: string;
  details?: unknown;
};

export type ErrorWithCode = Error & {
  code?: string;
};
