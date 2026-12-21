import { apiRequest } from "./http"

export type Category = {
  id: string
  name: string
  slug: string
  description?: string
  imageUrl?: string
  active: boolean
  createdAt: string
  updatedAt: string
}

export type CategoryInput = Pick<Category, "name" | "slug"> & {
  description?: string
  imageUrl?: string
  active?: boolean
}

export function getAdminCategories() {
  return apiRequest<Category[]>("/admin/categories")
}
