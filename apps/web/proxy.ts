import { NextResponse, type NextRequest } from "next/server"
import { auth } from "@/lib/auth"

export async function proxy(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (session?.user) return NextResponse.next()
  } catch {
    // Redirect when Better Auth cannot verify the session.
  }

  const loginUrl = new URL("/login", request.url)
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`)
  return NextResponse.redirect(loginUrl)
}

export const config = { matcher: ["/dashboard/:path*", "/packages/:id"] }
