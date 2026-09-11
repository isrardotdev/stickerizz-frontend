import axios from 'axios'

/**
 * Normalized error shape thrown by every api/* function. Callers can rely on
 * `.message` always being a user-safe string (backend message when present,
 * otherwise the fallback passed in at the call site).
 */
export class ApiError extends Error {
  readonly status?: number

  constructor(message: string, status?: number, options?: ErrorOptions) {
    super(message, options)
    this.name = 'ApiError'
    this.status = status
  }
}

const extractServerMessage = (error: unknown): string | undefined => {
  if (!axios.isAxiosError(error)) return undefined
  const msg = error.response?.data?.error
  return typeof msg === 'string' && msg.length > 0 ? msg : undefined
}

/**
 * Wraps any error thrown by an API call into an `ApiError`, preferring the
 * backend's `{ error: "..." }` message and falling back to `fallback`
 * otherwise (e.g. network failure, timeout, non-JSON response).
 */
export const toApiError = (error: unknown, fallback: string): ApiError => {
  if (error instanceof ApiError) return error

  const message = extractServerMessage(error) ?? fallback
  const status = axios.isAxiosError(error) ? error.response?.status : undefined
  return new ApiError(message, status, { cause: error })
}

/**
 * Extracts a user-facing message from an error caught at the UI layer.
 * Works with `ApiError` (thrown by api/* functions) as well as raw errors.
 */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof ApiError) return error.message
  return extractServerMessage(error) ?? fallback
}
