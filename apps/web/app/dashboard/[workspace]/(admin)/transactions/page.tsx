import { notFound } from "next/navigation"
import { AdminTransactions } from "@/components/admin-transactions/AdminTransactions"

export default async function AdminTransactionsPage({ params, searchParams }: { params: Promise<{ workspace: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { workspace } = await params
  if (workspace !== "admin") notFound()
  const query = await searchParams
  return <AdminTransactions initialStatus={typeof query.status === "string" ? query.status : ""} />
}
