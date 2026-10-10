import type { Problem } from './generated';

/** HTTP error response; carries RFC 9457 problem details when the backend sends them. */
export class ApiError extends Error {
  override readonly name = 'ApiError';
  readonly status: number;
  readonly problem: Problem | undefined;
  readonly requestId: string | undefined;

  constructor(status: number, problem: Problem | undefined, requestId: string | undefined) {
    super(problem?.title ?? `Request failed with status ${String(status)}`);
    this.status = status;
    this.problem = problem;
    this.requestId = requestId;
  }
}

/** Narrows `error` to an `ApiError`, optionally with a specific status. */
export function isApiError(error: unknown, status?: number): error is ApiError {
  return error instanceof ApiError && (status === undefined || error.status === status);
}
