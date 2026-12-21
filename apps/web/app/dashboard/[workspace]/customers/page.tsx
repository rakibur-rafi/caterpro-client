import { notFound } from "next/navigation"

import { AdminCustomers } from "@/components/admin-customers"

export default async function CustomersPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params
  if (workspace !== "admin") notFound()
  return <AdminCustomers />
}
