"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"

type SessionData = Awaited<ReturnType<typeof authClient.getSession>>["data"]

function dashboardPath(role?: string) {
  if (role === "manager") return "/dashboard/manager"
  if (role === "admin") return "/dashboard/admin"
  return "/dashboard/customer"
}

export function NavbarAccount({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname()
  const router = useRouter()
  const menuRef = useRef<HTMLDetailsElement>(null)
  const [session, setSession] = useState<SessionData>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  useEffect(() => {
    let active = true
    setIsLoading(true)

    async function checkSession() {
      try {
        const { data, error } = await authClient.getSession()
        if (!active) return
        if (error) {
          setSession(null)
          toast.error("We couldn’t check your sign-in status. Refresh the page and try again.")
        } else {
          setSession(data)
        }
      } catch {
        if (!active) return
        setSession(null)
        toast.error("We couldn’t check your sign-in status. Refresh the page and try again.")
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void checkSession()
    return () => { active = false }
  }, [pathname])

  async function logout() {
    if (isLoggingOut) return
    setIsLoggingOut(true)
    const toastId = toast.loading("Signing you out…")
    try {
      const { error } = await authClient.signOut()
      if (error) {
        toast.error("We couldn’t sign you out. Try again.", { id: toastId })
        return
      }
      setSession(null)
      menuRef.current?.removeAttribute("open")
      toast.success("You’re signed out.", { id: toastId })
      router.push("/")
      router.refresh()
    } catch {
      toast.error("We couldn’t sign you out. Try again.", { id: toastId })
    } finally {
      setIsLoggingOut(false)
    }
  }

  if (isLoading) return <span aria-label="Checking sign-in status" className="inline-block h-9 w-28 animate-pulse rounded-full bg-white/10" role="status" />

  if (!session?.user) return <div className={compact ? "flex gap-2" : "flex items-center gap-4"}>
    <Link className="rounded-sm px-1 py-2 text-[13px] text-white/90 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8CE0B4]" href="/login">Log in</Link>
    <Link className="rounded-full bg-white px-5 py-2.5 text-[12px] font-semibold text-[#061B31] shadow-sm transition-colors hover:bg-[#DFF3E5] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#8CE0B4]" href="/register">Sign up</Link>
  </div>

  const user = session.user
  const dashboard = dashboardPath(user.role)
  const displayName: string = user.name?.trim() || user.email || "Your account"
  const initials = displayName.split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("")

  return <div className={compact ? "flex items-center gap-2" : "flex items-center gap-3"}>
    <Link className="inline-flex min-h-10 items-center justify-center rounded-full bg-[#2B8A61] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#247A54] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#8CE0B4]" href={dashboard}>Dashboard</Link>
    <details className="group relative" ref={menuRef}>
      <summary aria-label={`Account menu for ${displayName}`} className="flex min-h-10 max-w-[190px] cursor-pointer list-none items-center gap-2 rounded-full border border-white/20 px-2.5 text-left text-sm text-white outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#8CE0B4] [&::-webkit-details-marker]:hidden">
        {user.image ? <Image alt="" aria-hidden className="size-7 shrink-0 rounded-full object-cover" height={28} src={user.image} unoptimized width={28} /> : <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#DFF3E5] text-[10px] font-bold text-[#247A54]">{initials}</span>}
        <span className="truncate text-xs font-medium">{displayName}</span>
        <span aria-hidden="true" className="text-[10px] text-white/70 transition-transform group-open:rotate-180">▾</span>
      </summary>
      <div className="absolute top-[calc(100%+10px)] right-0 z-30 min-w-48 rounded-xl border border-white/10 bg-[#0B2B47] p-2 shadow-xl">
        <p className="truncate px-3 py-2 text-xs text-white/60">{user.email}</p>
        <Link className="block rounded-lg px-3 py-2.5 text-sm text-white/90 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#8CE0B4]" href={`${dashboard}/profile`}>Profile</Link>
        <button className="mt-1 w-full rounded-lg px-3 py-2.5 text-left text-sm text-white/90 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#8CE0B4] disabled:opacity-50" disabled={isLoggingOut} onClick={logout} type="button">{isLoggingOut ? "Signing out…" : "Log out"}</button>
      </div>
    </details>
  </div>
}
