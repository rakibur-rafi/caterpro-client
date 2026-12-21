import { notFound } from "next/navigation"
import { PackageForm } from "@/components/manager-packages/PackageForm"

export default async function CreatePackagePage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params
  if (workspace !== "manager") notFound()
  return <PackageForm />
}
