import { apiClient, apiRequest } from './client'

export type TemplateListItem = {
  id: string
  title: string
  updatedAt: string
  previewUrl: string | null
}

export type TemplateRecord = {
  id: string
  title: string
  canvasData: unknown
  previewUrl: string
}

export const listTemplates = () =>
  apiRequest(async () => {
    const response = await apiClient.get<{ templates: TemplateListItem[] }>('/api/templates')
    return response.data.templates
  }, 'Failed to load templates. Please try again.')

export const getTemplate = (id: string) =>
  apiRequest(async () => {
    const response = await apiClient.get<{ template: TemplateRecord }>(`/api/templates/${id}`)
    return response.data.template
  }, 'Failed to load template. Please try again.')
