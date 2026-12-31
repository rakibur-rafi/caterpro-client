import { apiRequest } from "./http"
import type { Booking } from "./bookings"

export type AdminDashboardData = {
  totals: { customers: number; managers: number; packages: number; bookings: number; completedEvents: number; revenueReceivedMinor: number }
  monthlyRevenue: Array<{ month: string; amountMinor: number; transactionCount: number }>
  bookingStatusDistribution: Array<{ status: string; count: number }>
  managerBookingCounts: Array<{ managerId: string; managerName: string; bookingCount: number }>
  popularPackages: Array<{ packageId: string; packageName: string; bookingCount: number }>
  completedAwaitingPayment: Booking[]
}
export function getAdminDashboard() { return apiRequest<AdminDashboardData>("/dashboard/admin") }
