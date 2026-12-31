import { apiRequest, apiRequestWithMeta } from "./http"

export type BookingStatus = "Pending" | "Confirmed" | "Rejected" | "Cancelled" | "Preparation" | "In Progress" | "Completed"
export type PaymentStatus = "Pending" | "Paid" | "Failed" | "Refunded"
export type BookingMenuItem = { id?: string; name: string; description?: string; foodCategory: string; imageUrl?: string }
export type BookingPackage = { id: string; name: string; description: string; categoryName: string; images: string[]; pricePerPerson: number; currency: "BDT"; minimumGuests: number; menuItems: BookingMenuItem[]; additionalInfo?: string }
export type BookingEvent = { date: string; timeZone: string; location: string; guestCount: number; type?: string; contact?: string; instructions?: string }
export type Booking = {
  id: string
  packageId?: string
  package: BookingPackage
  customer: { name: string; email: string }
  manager: { name: string }
  event: BookingEvent
  currency: "BDT"
  pricePerPersonMinor: number
  totalAmountMinor: number
  status: BookingStatus
  paymentStatus: PaymentStatus
  statusHistory: Array<{ from?: BookingStatus; to: BookingStatus; actorId: string; at: string; note?: string }>
  statusTimestamps: Partial<Record<BookingStatus, string>>
  createdAt: string
  updatedAt: string
}
export type BookingInput = { packageId: string; event: Omit<BookingEvent, "date"> & { date: string } }
export type BookingPage = { data: Booking[]; meta?: { page: number; limit: number; totalItems: number; totalPages: number } }
export type CustomerDashboardData = { totalBookings: number; pendingRequests: number; confirmedBookings: number; completedEvents: number; totalAmountPaidMinor: number; recentBookings: Booking[] }
export type Payment = { id: string; bookingId: string; provider: "stripe"; checkoutSessionId?: string; amountMinor: number; currency: "BDT" | "USD"; bookingAmountBdtMinor: number; exchangeRateBdtPerUsd?: number; status: PaymentStatus; createdAt: string; updatedAt: string; paidAt?: string }
export type ManagerPaymentTransaction = { id: string; bookingId: string; customer: { name: string; email: string }; packageName: string; eventDate?: string; paymentMethod: "Stripe"; status: PaymentStatus; amountMinor: number; currency: "BDT"; createdAt: string; paidAt?: string }
export type ManagerPaymentsOverview = { transactions: ManagerPaymentTransaction[]; summary: { totalRevenueReceivedMinor: number; successfulTransactions: number; pendingTransactions: number; failedTransactions: number; refundedTransactions: number }; completedAwaitingPayment: Booking[]; completedAwaitingPaymentCount: number; meta: { page: number; limit: number; totalItems: number; totalPages: number } }

export function getCustomerDashboard() { return apiRequest<CustomerDashboardData>("/dashboard/customer") }
export function getCustomerBookings(page = 1) { return apiRequestWithMeta<Booking[]>(`/bookings?page=${page}&limit=12`) }
export function getManagerBookings(page = 1) { return apiRequestWithMeta<Booking[]>(`/manager/bookings?page=${page}&limit=12`) }
export function getManagerEvents(page = 1) { return apiRequestWithMeta<Booking[]>(`/manager/events?page=${page}&limit=12`) }
export function getBooking(id: string) { return apiRequest<Booking>(`/bookings/${encodeURIComponent(id)}`) }
export function getPayments() { return apiRequest<Payment[]>("/payments") }
export function getManagerPayments(query: { page?: number; limit?: number; status?: "all" | PaymentStatus; search?: string } = {}) {
  const params = new URLSearchParams({ page: String(query.page ?? 1), limit: String(query.limit ?? 10) })
  if (query.status && query.status !== "all") params.set("status", query.status)
  if (query.search) params.set("search", query.search)
  return apiRequest<ManagerPaymentsOverview>(`/manager/payments?${params.toString()}`)
}
