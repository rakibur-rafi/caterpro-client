import { apiRequest } from "@/lib/api/http"
import type { Profile } from "@/lib/api/profile"

export type ProfileUpdate = Pick<Profile, "name" | "phone" | "address" | "image">

export function updateMyProfile(input: ProfileUpdate) {
  return apiRequest<Profile>("/users/me", { method: "PATCH", body: input })
}
