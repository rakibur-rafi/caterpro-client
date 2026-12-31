import { notFound } from "next/navigation"
import { CustomerBookings } from "@/components/customer-bookings/CustomerBookings"
import { ManagerBookings } from "@/components/manager-bookings/ManagerBookings"
import { AdminBookings } from "@/components/admin-bookings/AdminBookings"

export default async function WorkspaceBookingsPage({ params, searchParams }: { params: Promise<{ workspace: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { workspace } = await params
  if (workspace === "customer") return <CustomerBookings />
  if (workspace === "manager") return <ManagerBookings />
  if (workspace === "admin") {
    const query = await searchParams
    const bookingStatus = typeof query.bookingStatus === "string" ? query.bookingStatus : ""
    const managerId = typeof query.managerId === "string" ? query.managerId : ""
    return <AdminBookings initialBookingStatus={bookingStatus} initialManagerId={managerId} />
  }
  notFound()
}
