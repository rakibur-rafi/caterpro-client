import { notFound } from "next/navigation"
import { BookingForm } from "@/components/booking-form/BookingForm"

export default async function NewBookingPage({ params, searchParams }: { params: Promise<{ workspace: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ workspace }, query] = await Promise.all([params, searchParams])
  if (workspace !== "customer") notFound()
  const packageId = query.packageId
  if (typeof packageId !== "string") notFound()
  return <BookingForm packageId={packageId} />
}
