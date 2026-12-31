import { apiRequest, apiRequestWithMeta, type ApiMeta } from "./http"
import type { Booking, Payment, PaymentStatus } from "./bookings"

export type AdminTransaction = Payment & { customer?: { name: string; email: string }; manager?: { name: string }; packageName?: string; bookingStatus?: string; eventDate?: string; paymentMethod: "Stripe" }
export type AdminTransactionsData = { transactions: AdminTransaction[]; awaitingPayments: Booking[]; awaitingPaymentsCount: number; summary: { paymentCounts: Record<PaymentStatus, number>; revenueReceivedMinor: number } }
export type AdminTransactionDetails = Payment & { paymentMethod: "Stripe"; booking?: Booking }
export function getAdminTransactions({ page = 1, limit = 12, status = "", search = "" }: { page?: number; limit?: number; status?: PaymentStatus | ""; search?: string } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) })
  if (status) params.set("status", status)
  if (search) params.set("search", search)
  return apiRequestWithMeta<AdminTransactionsData>(`/admin/payments?${params.toString()}`)
}
export function getAdminTransaction(id: string) { return apiRequest<AdminTransactionDetails>(`/admin/payments/${encodeURIComponent(id)}`) }
