import { apiRequest } from "@/lib/api/http"
import type { CateringPackage, PackageInput } from "@/lib/api/packages"

export function createPackage(input: PackageInput) { return apiRequest<CateringPackage>("/manager/packages", { method: "POST", body: input }) }
export function updatePackage(id: string, input: PackageInput) { return apiRequest<CateringPackage>(`/manager/packages/${encodeURIComponent(id)}`, { method: "PATCH", body: input }) }
export function deletePackage(id: string) { return apiRequest<{ id: string; deleted: true }>(`/manager/packages/${encodeURIComponent(id)}`, { method: "DELETE" }) }
export function deleteAdminPackage(id: string) { return apiRequest<{ id: string; deleted: true }>(`/admin/packages/${encodeURIComponent(id)}`, { method: "DELETE" }) }
export function updateAdminPackage(id: string, input: Partial<PackageInput> & { status?: "published" | "unpublished" }) { return apiRequest<CateringPackage>(`/admin/packages/${encodeURIComponent(id)}`, { method: "PATCH", body: input }) }
export function setPackageStatus(id: string, status: "published" | "unpublished") { return updateAdminPackage(id, { status }) }
