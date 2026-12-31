import { notFound } from "next/navigation"
import { CustomerBookings } from "@/components/customer-bookings/CustomerBookings"
import { ManagerBookings } from "@/components/manager-bookings/ManagerBookings"
import { AdminBookings } from "@/components/admin-bookings/AdminBookings"

export default async function WorkspaceBookingsPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params
  if (workspace === "customer") return <CustomerBookings />
  if (workspace === "manager") return <ManagerBookings />
  if (workspace === "admin") return <AdminBookings />
  notFound()
}
