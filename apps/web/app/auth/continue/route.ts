import { NextResponse, type NextRequest } from "next/server"
import { auth } from "@/lib/auth"

function dashboardPath(role?: string) {
  if (role === "manager") return "/dashboard/manager"
  if (role === "admin") return "/dashboard/admin"
  return "/dashboard/customer"
}

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) return NextResponse.redirect(new URL("/login", request.url))

  const requestedPath = request.nextUrl.searchParams.get("next")
  const nextPath = requestedPath?.startsWith("/") && !requestedPath.startsWith("//") && !requestedPath.startsWith("/login") && !requestedPath.startsWith("/register")
    ? requestedPath
    : dashboardPath(session.user.role)
  return NextResponse.redirect(new URL(nextPath, request.url))
}
