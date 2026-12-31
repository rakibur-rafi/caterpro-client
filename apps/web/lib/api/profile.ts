import { apiRequest } from "./http"

export type Profile = {
  id: string
  name: string
  email: string
  image: string | null
  phone: string
  address: string
  role: "customer" | "manager" | "admin"
  status: "active" | "inactive" | "suspended"
}

export function getMyProfile() {
  return apiRequest<Profile>("/users/me")
}
