import { notFound } from "next/navigation"
import { CustomerPayments } from "@/components/customer-payments/CustomerPayments"

export default async function CustomerPaymentsPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params
  if (workspace !== "customer") notFound()
  return <CustomerPayments />
}
