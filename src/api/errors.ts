export class NetworkError extends Error {
  readonly kind = 'network' as const;
  constructor(message = 'Network unavailable') {
    super(message);
    this.name = 'NetworkError';
  }
}

export class TimeoutError extends Error {
  readonly kind = 'timeout' as const;
  constructor(message = 'Request timed out') {
    super(message);
    this.name = 'TimeoutError';
  }
}

export class HttpError extends Error {
  readonly kind = 'http' as const;
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export type ApiError = NetworkError | TimeoutError | HttpError;

export const isApiError = (e: unknown): e is ApiError =>
  e instanceof NetworkError || e instanceof TimeoutError || e instanceof HttpError;

export const isConnectivityError = (e: unknown): boolean =>
  e instanceof NetworkError || e instanceof TimeoutError;
