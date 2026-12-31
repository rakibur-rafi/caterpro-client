import { apiRequest, apiRequestWithMeta, type ApiMeta } from "./http"
import type { AdminUser } from "./admin-users"
import type { Booking } from "./bookings"
import type { CateringPackage } from "./packages"

export type AdminManager = AdminUser & { packageCount: number; bookingCount: number }
export type AdminManagerDetails = { manager: AdminUser; packageCount: number; bookingCount: number; packages: CateringPackage[]; bookings: Booking[] }
export type ManagerPage = { data: AdminManager[]; meta: ApiMeta }

export function getAdminManagers({ search = "", status = "all", page = 1, limit = 12 }: { search?: string; status?: "all" | "active" | "inactive" | "suspended"; page?: number; limit?: number } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) })
  if (search) params.set("search", search)
  if (status !== "all") params.set("status", status)
  return apiRequestWithMeta<AdminManager[]>(`/admin/managers?${params.toString()}`)
}
export function getAdminManager(id: string) { return apiRequest<AdminManagerDetails>(`/admin/managers/${encodeURIComponent(id)}`) }
