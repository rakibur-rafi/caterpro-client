import { apiRequest } from "@/lib/api/http"
import type { Booking } from "@/lib/api/bookings"

export function cancelAdminBooking(id: string, reason: string) {
  return apiRequest<Booking>(`/admin/bookings/${encodeURIComponent(id)}/cancel`, { method: "POST", body: { reason } })
}
