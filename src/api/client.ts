import axios from 'axios'
import { env } from '../config/env'
import { toApiError } from './errors'

export const apiClient = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
})

/**
 * Runs an API call and normalizes any failure into an `ApiError` so callers
 * always catch a predictable shape with a user-safe `.message`.
 *
 * Usage:
 *   export const getThing = (id: string) =>
 *     apiRequest(async () => {
 *       const response = await apiClient.get<Thing>(`/api/things/${id}`)
 *       return response.data
 *     }, 'Unable to load thing. Please try again.')
 */
export const apiRequest = async <T>(fn: () => Promise<T>, fallbackMessage: string): Promise<T> => {
  try {
    return await fn()
  } catch (error) {
    throw toApiError(error, fallbackMessage)
  }
}
