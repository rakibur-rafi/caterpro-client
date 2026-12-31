"use client"

import { authClient } from "@/lib/auth-client"

const API_URL = (process.env.NEXT_PUBLIC_API_URL as string)

export class ApiError extends Error {
  constructor(message: string, public readonly status: number, public readonly code: string) {
    super(message)
    this.name = "ApiError"
  }
}

type RequestOptions = { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown }
export type ApiMeta = { page?: number; limit?: number; totalItems?: number; totalPages?: number }

export async function apiRequestWithMeta<T>(path: string, options: RequestOptions = {}): Promise<{ data: T; meta?: ApiMeta }> {
  const { data, error } = await authClient.token()
  if (error || !data?.token) throw new ApiError("Your session could not be verified. Sign in again and retry.", 401, "UNAUTHENTICATED")

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers: { Authorization: `Bearer ${data.token}`, ...(options.body ? { "Content-Type": "application/json" } : {}) },
      ...(options.body ? { body: JSON.stringify(options.body) } : {}),
      cache: "no-store",
    })
  } catch {
    throw new ApiError("CaterPro could not reach the server. Check your connection and try again.", 0, "NETWORK_ERROR")
  }

  const result = await response.json().catch(() => null) as { data?: T; meta?: ApiMeta; error?: { code?: string; message?: string } } | null
  if (!response.ok || !result || !("data" in result)) {
    throw new ApiError(result?.error?.message ?? "The request could not be completed. Try again.", response.status, result?.error?.code ?? "REQUEST_FAILED")
  }
  return { data: result.data as T, ...(result.meta ? { meta: result.meta } : {}) }
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  return (await apiRequestWithMeta<T>(path, options)).data
}

export async function apiRequestPublicWithMeta<T>(path: string): Promise<{ data: T; meta?: ApiMeta }> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, { method: "GET", cache: "no-store" })
  } catch {
    throw new ApiError("CaterPro could not reach the server. Check your connection and try again.", 0, "NETWORK_ERROR")
  }
  const result = await response.json().catch(() => null) as { data?: T; meta?: ApiMeta; error?: { code?: string; message?: string } } | null
  if (!response.ok || !result || !("data" in result)) {
    throw new ApiError(result?.error?.message ?? "Packages could not be loaded. Try again.", response.status, result?.error?.code ?? "REQUEST_FAILED")
  }
  return { data: result.data as T, ...(result.meta ? { meta: result.meta } : {}) }
}

export async function apiRequestPublic<T>(path: string, body: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" })
  } catch {
    throw new ApiError("CaterPro could not reach the server. Check your connection and try again.", 0, "NETWORK_ERROR")
  }
  const result = await response.json().catch(() => null) as { data?: T; error?: { code?: string; message?: string } } | null
  if (!response.ok || !result || !("data" in result)) {
    throw new ApiError(result?.error?.message ?? "The assistant could not reply. Try again.", response.status, result?.error?.code ?? "REQUEST_FAILED")
  }
  return result.data as T
}
