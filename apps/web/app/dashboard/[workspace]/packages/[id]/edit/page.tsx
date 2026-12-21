import { notFound } from "next/navigation"
import { PackageForm } from "@/components/manager-packages/PackageForm"

export default async function EditPackagePage({ params }: { params: Promise<{ workspace: string; id: string }> }) {
  const { workspace, id } = await params
  if (workspace !== "manager" && workspace !== "admin") notFound()
  return <PackageForm packageId={id} role={workspace} />
}
