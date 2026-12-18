import type { Locale } from '@/i18n/types';

export const SESSION_EXPIRED_EVENT = 'dbo:session-expired';
const LOCALE_STORAGE_KEY = 'dont-black-out.locale';

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export interface ApiOptions {
  guestToken?: string;
  locale?: Locale;
  signal?: AbortSignal;
}

function readStoredLocale(): Locale {
  if (typeof window === 'undefined') return 'es';
  const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  return stored === 'en' ? 'en' : 'es';
}

export async function api<T>(
  path: string,
  method = 'GET',
  data?: unknown,
  options: ApiOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    'Accept-Language': options.locale ?? readStoredLocale(),
  };

  if (data !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.guestToken) {
    headers['X-Guest-Token'] = options.guestToken;
  }

  const maxAttempts = 4;
  let response: Response | null = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      response = await fetch(`/api${path}`, {
        method,
        credentials: 'same-origin',
        headers,
        signal: options.signal,
        ...(data !== undefined ? { body: JSON.stringify(data) } : {}),
      });
      if (![502, 503, 504].includes(response.status) || attempt === maxAttempts) {
        break;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      if (attempt === maxAttempts) {
        throw new ApiError(0, 'Network error. Could not reach the server.');
      }
    }
    await new Promise((resolve) => window.setTimeout(resolve, 750));
  }

  if (!response) {
    throw new ApiError(0, 'Network error. Could not reach the server.');
  }

  const contentType = response.headers.get('content-type') ?? '';
  const body = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message =
      body && typeof body.error === 'string' ? body.error : `Request failed (${response.status})`;
    if (response.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
    }
    throw new ApiError(response.status, message, body?.details);
  }

  return body as T;
}
