import { notFound } from "next/navigation"
import { AdminTransactions } from "@/components/admin-transactions/AdminTransactions"

export default async function AdminTransactionsPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params
  if (workspace !== "admin") notFound()
  return <AdminTransactions />
}
