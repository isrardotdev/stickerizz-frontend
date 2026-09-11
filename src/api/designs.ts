import { apiClient, apiRequest } from './client'

export type DesignListItem = {
  id: string
  title: string | null
  previewUrl: string
  updatedAt: string
}

export type DesignRecord = {
  id: string
  title: string | null
  previewUrl: string
  canvasData: unknown
  updatedAt: string
  sourceTemplateId: string | null
}

export const listDesigns = () =>
  apiRequest(async () => {
    const response = await apiClient.get<{ designs: DesignListItem[] }>('/api/designs')
    return response.data.designs
  }, 'Failed to load designs. Please try again.')

export const getDesign = (id: string) =>
  apiRequest(async () => {
    const response = await apiClient.get<{ design: DesignRecord }>(`/api/designs/${id}`)
    return response.data.design
  }, 'Failed to load design. Please try again.')

export const createDesign = (input: {
  canvasData: unknown
  previewUrl: string
  sourceTemplateId?: string
}) =>
  apiRequest(async () => {
    const response = await apiClient.post<{
      design: { id: string; title: string | null; previewUrl: string }
    }>('/api/designs', input)
    return response.data.design
  }, 'Save failed. Please try again.')

export const updateDesign = (id: string, input: { canvasData: unknown; previewUrl: string }) =>
  apiRequest(async () => {
    const response = await apiClient.put<{ design: DesignRecord }>(`/api/designs/${id}`, input)
    return response.data.design
  }, 'Save failed. Please try again.')
