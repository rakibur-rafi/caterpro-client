import { apiRequest, apiRequestWithMeta } from "./http"

export type PackageStatus = "published" | "unpublished"
export type MenuItem = { id?: string; name: string; description?: string; foodCategory: string; imageUrl?: string }
export type CateringPackage = { id: string; name: string; description: string; categoryId: string; images: string[]; pricePerPerson: number; currency: "BDT"; minimumGuests: number; menuItems: MenuItem[]; additionalInfo?: string; status: PackageStatus; createdAt: string; updatedAt: string }
export type PackageInput = { name: string; description: string; categoryId: string; imageUrl?: string; pricePerPerson: number; minimumGuests: number; menuItems: MenuItem[]; additionalInfo?: string }
export type PackagePage = { data: CateringPackage[]; meta?: { page: number; limit: number; totalItems: number; totalPages: number } }
export function getManagerPackages(page = 1, status?: PackageStatus) {
  const query = new URLSearchParams({ page: String(page), limit: "24" }); if (status) query.set("status", status)
  return apiRequestWithMeta<CateringPackage[]>(`/manager/packages?${query}`)
}
export function getManagerPackage(id: string) { return apiRequest<CateringPackage>(`/manager/packages/${encodeURIComponent(id)}`) }
export function getAdminPackages(page = 1) { return apiRequestWithMeta<CateringPackage[]>(`/admin/packages?page=${page}&limit=24`) }
export function getAdminPackage(id: string) { return apiRequest<CateringPackage>(`/admin/packages/${encodeURIComponent(id)}`) }
export function getCategories() { return apiRequest<Array<{ id: string; name: string }>>("/categories") }
