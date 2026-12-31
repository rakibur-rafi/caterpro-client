import { notFound } from "next/navigation"
import { AdminManagers } from "@/components/admin-managers/AdminManagers"

export default async function AdminManagersPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params
  if (workspace !== "admin") notFound()
  return <AdminManagers />
}
