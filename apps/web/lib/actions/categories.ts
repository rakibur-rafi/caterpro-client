import { apiRequest } from "@/lib/api/http"
import type { Category, CategoryInput } from "@/lib/api/categories"

export function createCategory(input: CategoryInput) {
  return apiRequest<Category>("/admin/categories", { method: "POST", body: input })
}

export function updateCategory(id: string, input: Partial<CategoryInput>) {
  return apiRequest<Category>(`/admin/categories/${encodeURIComponent(id)}`, { method: "PATCH", body: input })
}

export function deleteCategory(id: string) {
  return apiRequest<{ category: Category; deactivated: boolean }>(`/admin/categories/${encodeURIComponent(id)}`, { method: "DELETE" })
}
