import { apiRequest, apiRequestPublicWithMeta, apiRequestWithMeta } from "./http"

export type PackageStatus = "published" | "unpublished"
export type MenuItem = { id?: string; name: string; description?: string; foodCategory: string; imageUrl?: string }
export type CateringPackage = { id: string; name: string; description: string; categoryName: string; images: string[]; pricePerPerson: number; currency: "BDT"; minimumGuests: number; menuItems: MenuItem[]; additionalInfo?: string; status: PackageStatus; createdAt: string; updatedAt: string }
export type PackageInput = { name: string; description: string; categoryName: string; imageUrl?: string; pricePerPerson: number; minimumGuests: number; menuItems: MenuItem[]; additionalInfo?: string }
export type PackagePage = { data: CateringPackage[]; meta?: { page: number; limit: number; totalItems: number; totalPages: number } }
export type PublicCateringPackage = CateringPackage & { manager: { id: string; name: string; image?: string } }
export type PublicPackagePage = { data: PublicCateringPackage[]; meta?: { page: number; limit: number; totalItems: number; totalPages: number } }
export function getManagerPackages(page = 1, status?: PackageStatus) {
  const query = new URLSearchParams({ page: String(page), limit: "24" }); if (status) query.set("status", status)
  return apiRequestWithMeta<CateringPackage[]>(`/manager/packages?${query}`)
}
export function getManagerPackage(id: string) { return apiRequest<CateringPackage>(`/manager/packages/${encodeURIComponent(id)}`) }
export function getAdminPackages({ page = 1, managerId = "", search = "", status = "all" }: { page?: number; managerId?: string; search?: string; status?: "all" | PackageStatus } = {}) { const params = new URLSearchParams({ page: String(page), limit: "24" }); if (managerId) params.set("managerId", managerId); if (search) params.set("search", search); if (status !== "all") params.set("status", status); return apiRequestWithMeta<CateringPackage[]>(`/admin/packages?${params.toString()}`) }
export function getAdminPackage(id: string) { return apiRequest<CateringPackage>(`/admin/packages/${encodeURIComponent(id)}`) }
export function getCategories() { return apiRequestPublicWithMeta<Array<{ id: string; name: string }>>("/categories").then((result) => result.data) }
export function getPublicPackages(params: URLSearchParams) { return apiRequestPublicWithMeta<PublicCateringPackage[]>(`/packages?${params.toString()}`) }
export function getPublicPackage(id: string) { return apiRequestPublicWithMeta<PublicCateringPackage>(`/packages/${encodeURIComponent(id)}`).then((result) => result.data) }
