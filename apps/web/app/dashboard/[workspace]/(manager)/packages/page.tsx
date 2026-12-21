import { notFound } from "next/navigation"
import { ManagerPackages } from "@/components/manager-packages/ManagerPackages"

export default async function ManagerPackagesPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params
  if (workspace !== "manager") notFound()
  return <ManagerPackages />
}
