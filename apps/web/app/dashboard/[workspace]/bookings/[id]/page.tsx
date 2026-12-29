import { notFound } from "next/navigation"
import { CustomerBookingDetails } from "@/components/customer-booking-details/CustomerBookingDetails"
import { ManagerBookingDetails } from "@/components/manager-booking-details/ManagerBookingDetails"

export default async function WorkspaceBookingPage({ params }: { params: Promise<{ workspace: string; id: string }> }) {
  const { workspace, id } = await params
  if (workspace === "customer") return <CustomerBookingDetails id={id} />
  if (workspace === "manager") return <ManagerBookingDetails id={id} />
  notFound()
}
