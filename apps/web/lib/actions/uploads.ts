import { authClient } from "@/lib/auth-client"
import { API_BASE_URL } from "@/lib/api/config"

export class UploadError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "UploadError"
  }
}

async function getJwtToken() {
  const { data, error } = await authClient.token()
  if (error || !data?.token) {
    throw new UploadError("Your session could not be verified. Sign in again and retry.")
  }
  return data.token
}

function responseError(status: number, fallback: string) {
  if (status === 401) return "Your session expired. Sign in again and retry."
  if (status === 413) return "This image is too large. Choose an image smaller than 5 MB."
  if (status === 415 || status === 422) return "Choose a JPG, PNG, or WebP image smaller than 5 MB."
  return fallback
}

export async function saveProfileImage(url: string): Promise<void> {
  const token = await getJwtToken()
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/users/me`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ profileImageUrl: url }),
    })
  } catch {
    throw new UploadError("Your account was created, but the photo could not be saved. You can add it from your profile.")
  }

  if (!response.ok) {
    throw new UploadError(responseError(response.status, "Your account was created, but the photo could not be saved. You can add it from your profile."))
  }
}
