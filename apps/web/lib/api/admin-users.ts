import { apiRequest, apiRequestWithMeta, type ApiMeta } from "./http"

export type AdminUserRole = "customer" | "manager" | "admin"
export type AdminUser = {
  id: string
  name: string
  email: string
  image?: string
  phone?: string
  emailVerified: boolean
  role: AdminUserRole
  status: "active" | "inactive" | "suspended"
  createdAt?: string
}

export type CustomerPage = { data: AdminUser[]; meta: ApiMeta }

export function getAdminCustomers({ search, page, limit = 12 }: { search: string; page: number; limit?: number }) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) })
  if (search) params.set("search", search)
  return apiRequestWithMeta<AdminUser[]>(`/admin/users?${params.toString()}`)
}

export function getAdminCustomer(id: string) {
  return apiRequest<AdminUser>(`/admin/users/${encodeURIComponent(id)}`)
}
