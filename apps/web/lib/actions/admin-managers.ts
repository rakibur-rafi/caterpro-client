import { apiRequest } from "@/lib/api/http"
import type { AdminUser } from "@/lib/api/admin-users"

export function updateManagerStatus(id: string, status: "active" | "inactive") {
  return apiRequest<AdminUser>(`/admin/managers/${encodeURIComponent(id)}/status`, { method: "PATCH", body: { status } })
}
