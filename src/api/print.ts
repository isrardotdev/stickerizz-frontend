import { apiClient, apiRequest } from './client'

export type PaperSize = 'A4' | 'LETTER'

export type SheetPlacement = {
  stickerId: string
  xMm: number
  yMm: number
  rotationDeg: number
}

export type PendingPrintJob = {
  id: string
  status: 'PENDING_PAYMENT'
  paperSize: PaperSize
  quantity: number
  totalAmount: number
  currency: string
  expiresAt: string
  createdAt: string
  payload: {
    paperSize: PaperSize
    marginMm: number
    placements: SheetPlacement[]
    quantity?: number
  }
  checkoutUrl: string | null
}

export const generateStickerSheetPdf = (payload: {
  paperSize: PaperSize
  marginMm: number
  placements: SheetPlacement[]
}) =>
  apiRequest(async () => {
    const response = await apiClient.post<{
      pdfUrl: string
      pdfPublicId: string
    }>('/api/print/sheets', payload, { timeout: 180000 })
    return response.data
  }, 'Unable to generate print sheet. Please try again.')

export const createPrintCheckoutSession = (payload: {
  paperSize: PaperSize
  marginMm: number
  placements: SheetPlacement[]
  quantity: number
  addressId: string
  couponCode?: string
}) =>
  apiRequest(async () => {
    const response = await apiClient.post<{
      printJobId: string
      checkoutUrl: string
    }>('/api/print/checkout-session', payload, { timeout: 30000 })
    return response.data
  }, 'Failed to create checkout session. Please try again.')

export type CouponValidationResult =
  | { valid: true; couponCode: string; discountType: string; discountAmount: number; originalTotal: number; discountedTotal: number }
  | { valid: false; message: string }

export const validateCoupon = (code: string, paperSize: PaperSize, quantity: number) =>
  apiRequest(async () => {
    const params = new URLSearchParams({ paperSize, quantity: String(quantity) })
    const response = await apiClient.get<CouponValidationResult>(
      `/api/print/coupons/${encodeURIComponent(code)}/validate?${params.toString()}`,
      { timeout: 10000 }
    )
    return response.data
  }, 'Unable to validate coupon. Please try again.')

export const getLatestPendingPrintJob = () =>
  apiRequest(async () => {
    const response = await apiClient.get<{
      pendingJob: PendingPrintJob | null
    }>('/api/print/jobs/pending-latest', { timeout: 15000 })
    return response.data.pendingJob
  }, 'Failed to load pending order. Please try again.')

export const cancelPendingPrintJob = (printJobId: string) =>
  apiRequest(async () => {
    await apiClient.post(`/api/print/jobs/${printJobId}/cancel`, undefined, { timeout: 15000 })
  }, 'Failed to cancel previous pending order. Please try again.')
