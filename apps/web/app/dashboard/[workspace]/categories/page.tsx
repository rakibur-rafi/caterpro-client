import { notFound } from "next/navigation"

import { AdminCategories } from "@/components/admin-categories"

export default async function CategoriesPage({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params
  if (workspace !== "admin") notFound()
  return <AdminCategories />
}
