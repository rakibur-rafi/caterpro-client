import { notFound } from "next/navigation"
import { CustomerBookingDetails } from "@/components/customer-booking-details/CustomerBookingDetails"
import { ManagerBookingDetails } from "@/components/manager-booking-details/ManagerBookingDetails"
import { AdminBookingDetails } from "@/components/admin-booking-details/AdminBookingDetails"

export default async function WorkspaceBookingPage({ params }: { params: Promise<{ workspace: string; id: string }> }) {
  const { workspace, id } = await params
  if (workspace === "customer") return <CustomerBookingDetails id={id} />
  if (workspace === "manager") return <ManagerBookingDetails id={id} />
  if (workspace === "admin") return <AdminBookingDetails id={id} />
  notFound()
}
