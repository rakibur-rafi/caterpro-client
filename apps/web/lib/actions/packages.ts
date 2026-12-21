import { apiRequest } from "@/lib/api/http"
import type { CateringPackage, PackageInput } from "@/lib/api/packages"

export function createPackage(input: PackageInput) { return apiRequest<CateringPackage>("/manager/packages", { method: "POST", body: input }) }
export function updatePackage(id: string, input: PackageInput) { return apiRequest<CateringPackage>(`/manager/packages/${encodeURIComponent(id)}`, { method: "PATCH", body: input }) }
export function deletePackage(id: string) { return apiRequest<CateringPackage>(`/manager/packages/${encodeURIComponent(id)}`, { method: "DELETE" }) }
