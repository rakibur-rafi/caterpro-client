import { notFound } from "next/navigation"
import { CustomerPayments } from "@/components/customer-payments/CustomerPayments"
import { ManagerPayments } from "@/components/manager-payments/ManagerPayments"

export default async function PaymentsPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params
  if (workspace === "customer") return <CustomerPayments />
  if (workspace === "manager") return <ManagerPayments />
  notFound()
}
