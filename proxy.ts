import { NextResponse, type NextRequest } from "next/server"

const SESSION_COOKIE_NAMES = new Set([
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
  "better-auth.session_data",
  "__Secure-better-auth.session_data",
])

export function proxy(request: NextRequest) {
  const hasSessionCookie = request.cookies.getAll().some(({ name }) => SESSION_COOKIE_NAMES.has(name))
  if (hasSessionCookie) return NextResponse.next()

  const loginUrl = new URL("/login", request.url)
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`)
  return NextResponse.redirect(loginUrl)
}

export const config = { matcher: ["/dashboard/:path*"] }
