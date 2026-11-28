import { apiClient, apiRequest } from './client'
import { ApiError } from './errors'

type RemoveBackgroundResponse = Blob

export type BackgroundRemovalStatus = 'queued' | 'processing' | 'done' | 'failed'

export type BackgroundRemovalProgress = {
  status: BackgroundRemovalStatus
  /** Place in line while queued (1 = next); 0 once processing. */
  position: number
}

export type RemoveBackgroundOptions = {
  /** Called on every status change, e.g. to show "In line: 2" / "Removing background…". */
  onStatus?: (progress: BackgroundRemovalProgress) => void
  /** Abort polling (e.g. the user closed the modal). */
  signal?: AbortSignal
}

type JobResponse = {
  jobId: string
  status: BackgroundRemovalStatus
  position: number
  error?: string
}

// Removal takes ~45s server-side, longer than any single request should stay
// open (our client times out at 30s, Cloudflare at 100s). So we start a job and
// poll. Polls are tiny GETs; 2s keeps the UI snappy without hammering the API.
const POLL_INTERVAL_MS = 2000
const MAX_WAIT_MS = 4 * 60 * 1000

const normalizeFilename = (input: File | Blob) => {
  if (input instanceof File && input.name) return input.name
  return 'upload.png'
}

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'))
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        reject(new DOMException('Aborted', 'AbortError'))
      },
      { once: true }
    )
  })

export const removeBackground = (
  image: File | Blob,
  options: RemoveBackgroundOptions = {}
): Promise<RemoveBackgroundResponse> =>
  apiRequest(async () => {
    const { onStatus, signal } = options
    const formData = new FormData()
    formData.append('image', image, normalizeFilename(image))

    const created = await apiClient.post<JobResponse>(
      '/images/remove-background/jobs',
      formData,
      { signal }
    )
    const { jobId } = created.data
    let last = `${created.data.status}:${created.data.position}`
    onStatus?.({ status: created.data.status, position: created.data.position })

    const deadline = Date.now() + MAX_WAIT_MS
    while (Date.now() < deadline) {
      await sleep(POLL_INTERVAL_MS, signal)
      const { data } = await apiClient.get<JobResponse>(
        `/images/remove-background/jobs/${jobId}`,
        { signal }
      )
      const key = `${data.status}:${data.position}`
      if (key !== last) {
        last = key
        onStatus?.({ status: data.status, position: data.position })
      }
      if (data.status === 'failed') {
        throw new ApiError(data.error ?? 'Background removal failed. Please try again.')
      }
      if (data.status === 'done') {
        const result = await apiClient.get<ArrayBuffer>(
          `/images/remove-background/jobs/${jobId}/result`,
          { responseType: 'arraybuffer', signal }
        )
        return new Blob([result.data], { type: 'image/png' })
      }
    }
    throw new ApiError('Background removal is taking too long. Please try again.')
  }, 'Unable to remove background. Please try again.')
