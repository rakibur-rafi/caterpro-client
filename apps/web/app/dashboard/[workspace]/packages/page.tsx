import { notFound } from "next/navigation"
import { AdminPackages } from "@/components/admin-packages/AdminPackages"
import { ManagerPackages } from "@/components/manager-packages/ManagerPackages"

export default async function PackagesPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params
  if (workspace === "manager") return <ManagerPackages />
  if (workspace === "admin") return <AdminPackages />
  notFound()
}
