import { uploadToImgBB } from "@/lib/actions/imageUpload"

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const SUPPORTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])

export function validateProfileImage(file: File): string | null {
  if (!SUPPORTED_IMAGE_TYPES.has(file.type)) {
    return "Choose a JPG, PNG, or WebP image."
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Choose an image smaller than 5 MB."
  }
  return null
}

export async function uploadImage(file: File): Promise<string> {
  const validationError = validateProfileImage(file)
  if (validationError) throw new Error(validationError)
  const formData = new FormData()
  formData.append("image", file)
  const result = await uploadToImgBB(formData)
  if (!result.ok) throw new Error(result.error)
  return result.imageUrl
}
