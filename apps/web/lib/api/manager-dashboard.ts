import { apiRequest } from "./http"
import type { Booking } from "./bookings"

export type ManagerDashboardData = {
  totals: {
    packages: number
    totalBookingRequests: number
    pendingRequests: number
    confirmedBookings: number
    completedEvents: number
    totalRevenueReceivedMinor: number
    successfulTransactions: number
    pendingTransactions: number
    completedAwaitingPayment: number
  }
  recentBookings: Booking[]
  completedAwaitingPayment: Booking[]
}

export function getManagerDashboard() {
  return apiRequest<ManagerDashboardData>("/dashboard/manager")
}
