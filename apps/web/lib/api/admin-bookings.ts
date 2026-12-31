import { apiRequest, apiRequestWithMeta, type ApiMeta } from "./http"
import type { Booking, BookingStatus, PaymentStatus } from "./bookings"

export type AdminBookingQuery = { search?: string; managerId?: string; eventDate?: string; bookingStatus?: BookingStatus | ""; paymentStatus?: PaymentStatus | ""; page?: number; limit?: number }
export type AdminBookingPage = { data: Booking[]; meta: ApiMeta }
export function getAdminBookings(query: AdminBookingQuery) {
  const params = new URLSearchParams({ page: String(query.page ?? 1), limit: String(query.limit ?? 12) })
  for (const key of ["search", "managerId", "eventDate", "bookingStatus", "paymentStatus"] as const) if (query[key]) params.set(key, query[key]!)
  return apiRequestWithMeta<Booking[]>(`/admin/bookings?${params.toString()}`)
}
export function getAdminBooking(id: string) { return apiRequest<Booking>(`/admin/bookings/${encodeURIComponent(id)}`) }
