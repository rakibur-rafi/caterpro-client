import { apiRequest } from "@/lib/api/http"
import type { Booking, BookingInput, BookingStatus } from "@/lib/api/bookings"

export function createBooking(input: BookingInput) { return apiRequest<Booking>("/bookings", { method: "POST", body: input }) }
export function cancelBooking(id: string) { return apiRequest<Booking>(`/bookings/${encodeURIComponent(id)}/cancel`, { method: "POST" }) }
export function transitionBooking(id: string, toStatus: BookingStatus, note?: string) {
  return apiRequest<Booking>(`/manager/bookings/${encodeURIComponent(id)}/transition`, { method: "POST", body: { toStatus, ...(note ? { note } : {}) } })
}
export function createBookingCheckout(id: string) {
  return apiRequest<{ checkoutUrl: string; sessionId: string; checkoutCurrency: "USD"; checkoutAmountMinor: number; bookingAmountBdtMinor: number; exchangeRateBdtPerUsd: number }>(`/bookings/${encodeURIComponent(id)}/checkout`, { method: "POST" })
}
export function refreshBookingPayment(id: string) { return apiRequest<{ paymentStatus: "Pending" | "Paid" | "Failed" | "Refunded" }>(`/bookings/${encodeURIComponent(id)}/payment/refresh`, { method: "POST" }) }
