import { notFound } from "next/navigation"
import { BookingPayment } from "@/components/booking-payment/BookingPayment"

export default async function BookingPaymentPage({ params }: { params: Promise<{ workspace: string; id: string }> }) {
  const { workspace, id } = await params
  if (workspace !== "customer") notFound()
  return <BookingPayment id={id} />
}
