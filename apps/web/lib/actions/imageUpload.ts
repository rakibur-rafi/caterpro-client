"use server"

import "server-only"

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])
type UploadResult = { ok: true; imageUrl: string } | { ok: false; error: string }

async function hasValidImageSignature(image: File) {
  const bytes = new Uint8Array(await image.slice(0, 12).arrayBuffer())
  if (image.type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (image.type === "image/png") return [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, index) => bytes[index] === byte)
  if (image.type === "image/webp") return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  return false
}

export async function uploadToImgBB(formData: FormData): Promise<UploadResult> {
  const image = formData.get("image")
  if (!(image instanceof File)) return { ok: false, error: "Choose an image to upload." }
  if (!ALLOWED_IMAGE_TYPES.has(image.type)) return { ok: false, error: "Choose a JPG, PNG, or WebP image." }
  if (image.size > MAX_IMAGE_BYTES) return { ok: false, error: "Choose an image smaller than 5 MB." }
  if (!(await hasValidImageSignature(image))) return { ok: false, error: "This file is not a valid JPG, PNG, or WebP image." }

  const apiKey = process.env.IMGBB_API_KEY
  if (!apiKey) return { ok: false, error: "Image uploads are not configured. Try again later." }

  const uploadData = new FormData()
  uploadData.append("image", image, image.name)

  let response: Response
  try {
    response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      body: uploadData,
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    })
  } catch {
    return { ok: false, error: "The image upload was interrupted. Check your connection and try again." }
  }

  if (!response.ok) return { ok: false, error: "The image could not be uploaded. Try again." }

  let result: { success?: boolean; data?: { url?: string } }
  try {
    result = await response.json() as { success?: boolean; data?: { url?: string } }
  } catch {
    return { ok: false, error: "The image service returned an unexpected response. Try again." }
  }

  if (!result.success || !result.data?.url || !/^https:\/\//i.test(result.data.url)) {
    return { ok: false, error: "The image could not be uploaded. Try again." }
  }

  return { ok: true, imageUrl: result.data.url }
}
