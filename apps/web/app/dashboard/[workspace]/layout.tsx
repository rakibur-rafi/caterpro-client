import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"

import { DashboardShell, type DashboardRole } from "@/components/dashboard-shell"
import { auth } from "@/lib/auth"

const roles = new Set<DashboardRole>(["customer", "manager", "admin"])

export default async function WorkspaceLayout({ children, params }: Readonly<{
  children: React.ReactNode
  params: Promise<{ workspace: string }>
}>) {
  const { workspace } = await params
  if (!roles.has(workspace as DashboardRole)) notFound()

  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect(`/login?next=${encodeURIComponent(`/dashboard/${workspace}`)}`)

  const sessionRole = session.user.role as DashboardRole
  if (!roles.has(sessionRole)) redirect("/login")
  if (workspace !== sessionRole) redirect(`/dashboard/${sessionRole}`)

  return <DashboardShell role={sessionRole} user={{ name: session.user.name, email: session.user.email, image: session.user.image ?? null }}>{children}</DashboardShell>
}
