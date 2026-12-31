import { notFound } from "next/navigation"
import { AdminPackages } from "@/components/admin-packages/AdminPackages"
import { ManagerPackages } from "@/components/manager-packages/ManagerPackages"
import { PackageBrowser } from "@/components/package-browser/PackageBrowser"

export default async function PackagesPage({ params, searchParams }: { params: Promise<{ workspace: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ workspace }, query] = await Promise.all([params, searchParams])
  if (workspace === "manager") return <ManagerPackages />
  if (workspace === "admin") return <AdminPackages managerId={typeof query.managerId === "string" ? query.managerId : ""} />
  if (workspace === "customer") return <PackageBrowser initialParams={Object.fromEntries(Object.entries(query).flatMap(([key, value]) => typeof value === "string" ? [[key, value]] : []))} />
  notFound()
}
