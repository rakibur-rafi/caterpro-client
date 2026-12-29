import { notFound } from "next/navigation"
import { ManagerBookings } from "@/components/manager-bookings/ManagerBookings"

export default async function ManagerEventsPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params
  if (workspace !== "manager") notFound()
  return <ManagerBookings events />
}
