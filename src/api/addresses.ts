import { apiClient, apiRequest } from './client'

export type Address = {
  id: string
  userId: string
  isDefault: boolean
  fullName: string
  email: string
  phone: string
  line1: string
  line2?: string | null
  city: string
  state: string
  postalCode: string
  country: string
  createdAt: string
  updatedAt: string
}

export type AddressInput = {
  fullName: string
  email: string
  phone: string
  line1: string
  line2?: string
  city: string
  state: string
  postalCode: string
  country?: string
  isDefault?: boolean
}

export const listAddresses = () =>
  apiRequest(async () => {
    const response = await apiClient.get<Address[]>('/api/addresses')
    return response.data
  }, 'Failed to load addresses. Please try again.')

export const createAddress = (input: AddressInput) =>
  apiRequest(async () => {
    const response = await apiClient.post<Address>('/api/addresses', input)
    return response.data
  }, 'Unable to save address. Please try again.')

export const updateAddress = (addressId: string, input: AddressInput) =>
  apiRequest(async () => {
    const response = await apiClient.put<Address>(`/api/addresses/${addressId}`, input)
    return response.data
  }, 'Unable to update address. Please try again.')

export const deleteAddress = (addressId: string) =>
  apiRequest(async () => {
    await apiClient.delete(`/api/addresses/${addressId}`)
  }, 'Unable to delete address. Please try again.')

export const setDefaultAddress = (addressId: string) =>
  apiRequest(async () => {
    const response = await apiClient.post<Address>(`/api/addresses/${addressId}/set-default`, undefined)
    return response.data
  }, 'Unable to set default address. Please try again.')
