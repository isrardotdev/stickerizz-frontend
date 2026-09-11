import { apiClient, apiRequest } from './client'

export type SavedSticker = {
  id: string
  title: string | null
  imageUrl: string
  widthPx: number
  heightPx: number
  widthMm: number | null
  heightMm: number | null
  bytes: number | null
  designId: string | null
  createdAt: string
}

export const listStickers = () =>
  apiRequest(async () => {
    const response = await apiClient.get<{ stickers: SavedSticker[] }>('/api/stickers')
    return response.data.stickers
  }, 'Failed to load stickers. Please try again.')

export const createSticker = (payload: {
  designId?: string
  imageUrl: string
  imagePublicId: string
  widthPx: number
  heightPx: number
  widthMm?: number
  heightMm?: number
  bytes?: number
}) =>
  apiRequest(async () => {
    const response = await apiClient.post<{ sticker: SavedSticker }>('/api/stickers', payload)
    return response.data.sticker
  }, 'Unable to save sticker. Please try again.')

export const deleteSticker = (id: string) =>
  apiRequest(async () => {
    await apiClient.delete(`/api/stickers/${id}`)
  }, 'Unable to delete sticker. Please try again.')
