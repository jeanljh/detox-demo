import { env } from '../config/env';
import type { ApiErrorBody } from '../../shared/apiTypes';
import { HttpError, NetworkError, TimeoutError } from './errors';
import { connectivity } from './connectivity';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface RequestOptions {
  body?: unknown;
  retries?: number;
}

let authToken: string | undefined;
export const setAuthToken = (token: string | undefined): void => {
  authToken = token;
};

const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

const isRetryable = (e: unknown): boolean =>
  e instanceof NetworkError || e instanceof TimeoutError || (e instanceof HttpError && e.status >= 500);

async function once<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.apiTimeoutMs);
  let res: Response;
  try {
    res = await fetch(`${env.apiBaseUrl}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        'X-Tenant': env.tenant,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (e) {
    const aborted = e instanceof Error && e.name === 'AbortError';
    throw aborted ? new TimeoutError() : new NetworkError();
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    let payload: Partial<ApiErrorBody> = {};
    try {
      payload = (await res.json()) as ApiErrorBody;
    } catch {}
    throw new HttpError(
      res.status,
      payload.code ?? 'HTTP_ERROR',
      payload.message ?? `Request failed (${res.status})`,
    );
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export async function request<T>(
  method: Method,
  path: string,
  { body, retries = method === 'GET' ? 2 : 0 }: RequestOptions = {},
): Promise<T> {
  let attempt = 0;
  for (;;) {
    try {
      const result = await once<T>(method, path, body);
      connectivity.report(true);
      return result;
    } catch (e) {
      if (e instanceof NetworkError || e instanceof TimeoutError) {
        connectivity.report(false);
      } else {
        connectivity.report(true);
      }
      if (attempt >= retries || !isRetryable(e)) {
        throw e;
      }
      attempt += 1;
      await sleep(200 * 2 ** (attempt - 1));
    }
  }
}
