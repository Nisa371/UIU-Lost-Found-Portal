import { env } from '@/config/env';
import { ApiError, type ApiErrorPayload } from '@/types';

const TOKEN_STORAGE_KEY = 'uiu_lnf_access_token';

type UnauthorizedHandler = () => void;

let onUnauthorizedHandler: UnauthorizedHandler | null = null;
let credentialsMode: RequestCredentials = 'same-origin';
let inMemoryToken: string | null = null;

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function getAccessToken(): string | null {
  if (inMemoryToken) return inMemoryToken;
  if (!canUseStorage()) return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token: string | null): void {
  inMemoryToken = token;
  if (!canUseStorage()) return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Fallback to in-memory token only
  }
}

export function clearAccessToken(): void {
  setAccessToken(null);
}

export function setOnUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  onUnauthorizedHandler = handler;
}

export function setCredentialsMode(mode: RequestCredentials): void {
  credentialsMode = mode;
}

export type QueryParamValue = string | number | boolean | undefined | null;

export function buildQueryString(
  params?: Record<string, QueryParamValue>,
): string {
  if (!params) return '';
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (
      value === undefined ||
      value === null ||
      value === '' ||
      value === 'ALL'
    ) {
      continue;
    }
    searchParams.set(key, String(value));
  }

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

export interface HttpRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  skipAuth?: boolean;
  signal?: AbortSignal;
}

function isErrorEnvelope(
  value: unknown,
): value is { error: Partial<ApiErrorPayload> } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'error' in value &&
    typeof (value as { error: unknown }).error === 'object' &&
    (value as { error: unknown }).error !== null
  );
}

export async function httpRequest<T>(
  path: string,
  options: HttpRequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, headers = {}, skipAuth = false, signal } = options;

  const requestHeaders = new Headers(headers);
  if (!skipAuth) {
    const token = getAccessToken();
    if (token) {
      requestHeaders.set('Authorization', `Bearer ${token}`);
    }
  }

  const isFormData =
    typeof FormData !== 'undefined' && body instanceof FormData;
  let serializedBody: BodyInit | undefined;

  if (body !== undefined && body !== null) {
    if (isFormData) {
      serializedBody = body;
    } else {
      if (!requestHeaders.has('Content-Type')) {
        requestHeaders.set('Content-Type', 'application/json');
      }
      serializedBody = JSON.stringify(body);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      headers: requestHeaders,
      body: serializedBody,
      credentials: credentialsMode,
      signal,
    });
  } catch {
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      'Unable to reach the server. Please check your connection.',
    );
  }

  if (response.ok) {
    if (response.status === 204) {
      return undefined as T;
    }
    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
  }

  if (response.status === 401 && !skipAuth && onUnauthorizedHandler) {
    onUnauthorizedHandler();
  }

  let parsedBody: unknown;
  try {
    const text = await response.text();
    parsedBody = text ? JSON.parse(text) : undefined;
  } catch {
    parsedBody = undefined;
  }

  if (isErrorEnvelope(parsedBody)) {
    const err = parsedBody.error;
    throw new ApiError(
      response.status,
      err.code ?? `HTTP_${response.status}`,
      err.message ?? `Request failed with status ${response.status}.`,
      err.fieldErrors,
      err.traceId,
    );
  }

  throw new ApiError(
    response.status,
    `HTTP_${response.status}`,
    `Request failed with status ${response.status}.`,
  );
}
