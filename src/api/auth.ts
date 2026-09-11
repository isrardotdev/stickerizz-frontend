import { apiClient, apiRequest } from './client'

export type AuthUser = {
  id: string
  email: string
  name: string | null
  role: string
  avatarUrl: string | null
  hasPassword: boolean
}

export type AuthResponse = { user: AuthUser }

export const login = (input: { email: string; password: string }) =>
  apiRequest(async () => {
    const response = await apiClient.post<AuthResponse>('/auth/login', input)
    return response.data
  }, 'Incorrect email or password. Please try again.')

export const register = (input: { email: string; password: string; name?: string }) =>
  apiRequest(async () => {
    const response = await apiClient.post<AuthResponse>('/auth/register', input)
    return response.data
  }, 'Unable to create account. Please try again.')

export const me = () =>
  apiRequest(async () => {
    const response = await apiClient.get<{ user: AuthUser }>('/auth/me')
    return response.data.user
  }, 'Unable to load your account. Please try again.')

export const changePassword = (input: { oldPassword: string; newPassword: string }) =>
  apiRequest(async () => {
    await apiClient.post('/auth/change-password', input)
  }, 'Unable to change password. Please try again.')

export const googleLogin = (accessToken: string) =>
  apiRequest(async () => {
    const response = await apiClient.post<AuthResponse>('/auth/google', { accessToken })
    return response.data
  }, 'Google sign-in failed. Please try again.')

export const logout = () =>
  apiRequest(async () => {
    await apiClient.post('/auth/logout')
  }, 'Unable to sign out. Please try again.')
