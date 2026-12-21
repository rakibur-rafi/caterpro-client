import { apiRequest } from "@/lib/api/http"
import type { AdminUser, AdminUserRole } from "@/lib/api/admin-users"

export function updateCustomerRole(id: string, role: Exclude<AdminUserRole, "customer">) {
  return apiRequest<AdminUser>(`/admin/users/${encodeURIComponent(id)}`, { method: "PATCH", body: { role } })
}
