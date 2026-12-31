import { notFound } from "next/navigation"

import { ProfilePage } from "@/components/profile/ProfilePage"
import type { DashboardRole } from "@/components/dashboard-shell"

const roles = new Set<DashboardRole>(["customer", "manager", "admin"])

export default async function ProfileRoute({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params
  if (!roles.has(workspace as DashboardRole)) notFound()
  return <ProfilePage />
}
