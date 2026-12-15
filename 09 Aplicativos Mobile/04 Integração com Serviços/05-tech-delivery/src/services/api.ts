const DEFAULT_TIMEOUT_MS = 12000;

type RequestConfig = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
};

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.trim().replace(/\/+$/, '');
}

function buildUrl(path: string): string {
  const sanitizedPath = path.startsWith('/') ? path : `/${path}`;

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const baseUrl = normalizeBaseUrl(process.env.EXPO_PUBLIC_API_BASE_URL ?? '');

  if (!baseUrl) {
    throw new ApiError(
      'Configuracao de API ausente. Defina EXPO_PUBLIC_API_BASE_URL para continuar.',
    );
  }

  return `${baseUrl}${sanitizedPath}`;
}

async function parseBody(response: Response): Promise<unknown> {
  const responseText = await response.text();

  if (!responseText) {
    return null;
  }

  try {
    return JSON.parse(responseText) as unknown;
  } catch {
    throw new ApiError('Resposta invalida da API.');
  }
}

function extractApiMessage(data: unknown): string | null {
  if (!data || typeof data !== 'object') {
    return null;
  }

  const maybeMessage = (data as { message?: unknown }).message;

  if (typeof maybeMessage !== 'string') {
    return null;
  }

  const trimmedMessage = maybeMessage.trim();
  return trimmedMessage.length > 0 ? trimmedMessage : null;
}

export async function request<T>(path: string, config: RequestConfig = {}): Promise<T> {
  const controller = new AbortController();
  const timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const hasBody = config.body !== undefined;

    const response = await fetch(buildUrl(path), {
      method: config.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        ...(hasBody ? { 'Content-Type': 'application/json' } : null),
        ...config.headers,
      },
      body: hasBody ? JSON.stringify(config.body) : undefined,
      signal: controller.signal,
    });

    const responseData = await parseBody(response);

    if (!response.ok) {
      const message =
        extractApiMessage(responseData) ??
        'Nao foi possivel completar a solicitacao no momento. Tente novamente.';
      throw new ApiError(message, response.status);
    }

    return responseData as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError('Tempo limite da requisicao excedido. Verifique sua conexao e tente novamente.');
    }

    throw new ApiError('Falha de conexao com o servidor. Tente novamente.');
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  get<T>(path: string, config?: Omit<RequestConfig, 'method' | 'body'>) {
    return request<T>(path, {
      ...config,
      method: 'GET',
    });
  },

  post<T>(path: string, body: unknown, config?: Omit<RequestConfig, 'method' | 'body'>) {
    return request<T>(path, {
      ...config,
      method: 'POST',
      body,
    });
  },
};
