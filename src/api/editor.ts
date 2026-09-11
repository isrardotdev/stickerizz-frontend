import { apiClient, apiRequest } from './client'

type RemoveBackgroundResponse = Blob

const normalizeFilename = (input: File | Blob) => {
  if (input instanceof File && input.name) return input.name
  return 'upload.png'
}

export const removeBackground = (image: File | Blob): Promise<RemoveBackgroundResponse> =>
  apiRequest(async () => {
    const formData = new FormData()
    formData.append('image', image, normalizeFilename(image))

    const response = await apiClient.post('/images/remove-background', formData, {
      responseType: 'arraybuffer',
    })

    return new Blob([response.data], { type: 'image/png' })
  }, 'Unable to remove background. Please try again.')
