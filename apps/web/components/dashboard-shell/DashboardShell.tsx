"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"

export type DashboardRole = "customer" | "manager" | "admin"
export type DashboardUser = { name: string; email: string; image: string | null }

type IconName = "overview" | "bookings" | "packages" | "events" | "payments" | "customers" | "managers" | "categories" | "transactions" | "profile"
type NavItem = { label: string; href: string; icon: IconName }

function navigationFor(role: DashboardRole): NavItem[] {
  const base = `/dashboard/${role}`
  if (role === "customer") return [
    { label: "Overview", href: base, icon: "overview" },
    { label: "Explore packages", href: `${base}/packages`, icon: "packages" },
    { label: "My bookings", href: `${base}/bookings`, icon: "bookings" },
    { label: "Payments", href: `${base}/payments`, icon: "payments" },
    { label: "Profile", href: `${base}/profile`, icon: "profile" },
  ]
  if (role === "manager") return [
    { label: "Overview", href: base, icon: "overview" },
    { label: "Packages", href: `${base}/packages`, icon: "packages" },
    { label: "Bookings", href: `${base}/bookings`, icon: "bookings" },
    { label: "Events", href: `${base}/events`, icon: "events" },
    { label: "Payments", href: `${base}/payments`, icon: "payments" },
    { label: "Profile", href: `${base}/profile`, icon: "profile" },
  ]
  return [
    { label: "Overview", href: base, icon: "overview" },
    { label: "Customers", href: `${base}/customers`, icon: "customers" },
    { label: "Managers", href: `${base}/managers`, icon: "managers" },
    { label: "Categories", href: `${base}/categories`, icon: "categories" },
    { label: "Packages", href: `${base}/packages`, icon: "packages" },
    { label: "Bookings", href: `${base}/bookings`, icon: "bookings" },
    { label: "Transactions", href: `${base}/transactions`, icon: "transactions" },
    { label: "Profile", href: `${base}/profile`, icon: "profile" },
  ]
}

const iconPaths: Record<IconName, string[]> = {
  overview: ["M3 3h7v7H3z", "M14 3h7v7h-7z", "M3 14h7v7H3z", "M14 14h7v7h-7z"],
  bookings: ["M7 3v3", "M17 3v3", "M4 9h16", "M5 5h14a1 1 0 0 1 1 1v13H4V6a1 1 0 0 1 1-1Z"],
  packages: ["m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z", "m4.5 7.7 7.5 4.4 7.5-4.4", "M12 12v9"],
  events: ["M4 5h16v15H4z", "M8 3v4", "M16 3v4", "M8 11h3", "M8 15h6"],
  payments: ["M3 6h18v13H3z", "M3 10h18", "M7 15h3"],
  customers: ["M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20", "M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M17 8h4", "M19 6v4"],
  managers: ["M3 7h18v13H3z", "M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", "M3 12h18", "M10 12v2h4v-2"],
  categories: ["M4 4h6v6H4z", "M14 4h6v6h-6z", "M4 14h6v6H4z", "M14 14h6v6h-6z"],
  transactions: ["M6 3h9l4 4v14H6z", "M14 3v5h5", "M9 12h7", "M9 16h7"],
  profile: ["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2", "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"],
}

function NavIcon({ name }: { name: IconName }) {
  return <svg aria-hidden="true" className="size-[18px] shrink-0" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" viewBox="0 0 24 24">{iconPaths[name].map((path) => <path d={path} key={path} />)}</svg>
}

function SidebarNavigation({ role, pathname, onNavigate }: { role: DashboardRole; pathname: string; onNavigate?: () => void }) {
  const items = navigationFor(role)
  return <nav aria-label="Dashboard navigation" className="mt-8">
    <p className="mb-2 px-3 text-[11px] font-semibold tracking-wide text-white/45">WORKSPACE</p>
    <ul className="space-y-1">
      {items.map((item) => {
        const active = pathname === item.href || (item.href !== `/dashboard/${role}` && pathname.startsWith(`${item.href}/`))
        return <li key={item.href}><Link aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8CE0B4] ${active ? "bg-[#2B8A61] font-semibold text-white" : "text-white/70 hover:bg-white/8 hover:text-white"}`} href={item.href} onClick={onNavigate}><NavIcon name={item.icon} />{item.label}</Link></li>
      })}
    </ul>
  </nav>
}

function Brand({ href }: { href: string }) {
  return <Link aria-label="CaterPro dashboard home" className="inline-flex items-center gap-2.5 rounded-sm text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8CE0B4]" href={href}>
    <span aria-hidden="true" className="size-7 rounded-full bg-[#2B8A61]" /><span className="text-[15px] font-bold tracking-[-0.02em]">CATERPRO</span>
  </Link>
}

function Sidebar({ role, pathname, onNavigate }: { role: DashboardRole; pathname: string; onNavigate?: () => void }) {
  const roleName = role === "manager" ? "Catering manager" : role === "admin" ? "Administrator" : "Customer"
  return <div className="flex h-full min-h-0 flex-col bg-[#061B31] px-4 py-6">
    <div className="flex items-center justify-between"><Brand href={`/`} />{onNavigate && <button aria-label="Close dashboard navigation" className="flex size-10 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#8CE0B4]" onClick={onNavigate} type="button"><svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" /></svg></button>}</div>
    <div className="mt-8 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3">
      <p className="text-xs font-semibold text-white">{roleName} workspace</p>
      <p className="mt-1 text-[11px] text-white/50">CaterPro dashboard</p>
    </div>
    <SidebarNavigation onNavigate={onNavigate} pathname={pathname} role={role} />
    <div className="mt-auto border-t border-white/10 pt-4 text-[11px] text-white/40">CaterPro · Event catering, made easier</div>
  </div>
}

function avatarInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "C"
}

export function DashboardShell({ role, user, children }: { role: DashboardRole; user: DashboardUser; children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const accountMenuRef = useRef<HTMLDetailsElement>(null)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const items = navigationFor(role)
  const activeItem = [...items].reverse().find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`)) ?? { label: "Overview", href: `/dashboard/${role}`, icon: "overview" as const }
  const dashboard = `/dashboard/${role}`
  const displayName = user.name.trim() || user.email

  useEffect(() => {
    if (!isMobileSidebarOpen) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsMobileSidebarOpen(false)
    }
    window.addEventListener("keydown", closeOnEscape)
    return () => window.removeEventListener("keydown", closeOnEscape)
  }, [isMobileSidebarOpen])

  async function logout() {
    const toastId = toast.loading("Signing you out…")
    try {
      const { error } = await authClient.signOut()
      if (error) {
        toast.error("We couldn’t sign you out. Try again.", { id: toastId })
        return
      }
      toast.success("You’re signed out.", { id: toastId })
      router.push("/")
      router.refresh()
    } catch {
      toast.error("We couldn’t sign you out. Try again.", { id: toastId })
    }
  }

  return <div className="min-h-screen bg-[#F8F9F5] lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
    <aside className="sticky top-0 hidden h-screen lg:block"><Sidebar pathname={pathname} role={role} /></aside>

    {isMobileSidebarOpen && <>
      <button aria-label="Close dashboard menu" className="fixed inset-0 z-40 bg-[#061B31]/55 lg:hidden" onClick={() => setIsMobileSidebarOpen(false)} type="button" />
      <aside aria-label="Dashboard navigation" className="fixed inset-y-0 left-0 z-50 w-[min(17rem,85vw)] shadow-2xl lg:hidden" id="dashboard-mobile-sidebar" role="dialog"><Sidebar onNavigate={() => setIsMobileSidebarOpen(false)} pathname={pathname} role={role} /></aside>
    </>}

    <div className="min-w-0">
      <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#D9E0D8] bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
        <div className="flex min-w-0 items-center gap-3">
          <button aria-controls="dashboard-mobile-sidebar" aria-expanded={isMobileSidebarOpen} aria-label={isMobileSidebarOpen ? "Close dashboard navigation" : "Open dashboard navigation"} className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#D9E0D8] text-[#10233A] hover:bg-[#F0F3EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61] lg:hidden" onClick={() => setIsMobileSidebarOpen((open) => !open)} type="button">
            <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <div className="min-w-0"><p className="hidden text-[11px] text-[#6B7A89] sm:block">{role === "manager" ? "Catering manager" : role === "admin" ? "Administration" : "Customer account"}</p><h1 className="truncate text-base font-semibold text-[#10233A] sm:text-lg">{activeItem.label}</h1></div>
        </div>

        <details className="group relative" ref={accountMenuRef}>
          <summary aria-label={`Account menu for ${displayName}`} className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full pl-1 pr-2 text-left outline-none hover:bg-[#F0F3EE] focus-visible:ring-2 focus-visible:ring-[#2B8A61] [&::-webkit-details-marker]:hidden sm:gap-2.5 sm:pr-3">
            {user.image ? <Image alt="" aria-hidden className="size-9 rounded-full object-cover" height={36} src={user.image} unoptimized width={36} /> : <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-[#DFF3E5] text-xs font-bold text-[#247A54]">{avatarInitials(displayName)}</span>}
            <span className="hidden min-w-0 sm:block"><span className="block max-w-36 truncate text-xs font-semibold text-[#10233A]">{displayName}</span><span className="block text-[10px] text-[#6B7A89]">{role === "manager" ? "Catering manager" : role === "admin" ? "Administrator" : "Customer"}</span></span>
            <span aria-hidden="true" className="hidden text-xs text-[#6B7A89] sm:block">▾</span>
          </summary>
          <div className="absolute top-[calc(100%+10px)] right-0 z-40 min-w-52 rounded-xl border border-[#D9E0D8] bg-white p-2 shadow-[0_12px_32px_rgba(6,27,49,0.14)]">
            <p className="truncate px-3 py-2 text-xs text-[#6B7A89]">{user.email}</p>
            <Link className="block rounded-lg px-3 py-2.5 text-sm text-[#10233A] hover:bg-[#F0F3EE] focus-visible:outline-2 focus-visible:outline-[#2B8A61]" href={`${dashboard}/profile`} onClick={() => accountMenuRef.current?.removeAttribute("open")}>Profile</Link>
            <button className="mt-1 w-full rounded-lg px-3 py-2.5 text-left text-sm text-[#10233A] hover:bg-[#F0F3EE] focus-visible:outline-2 focus-visible:outline-[#2B8A61]" onClick={logout} type="button">Log out</button>
          </div>
        </details>
      </header>

      <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9" id="main-content">{children}</main>
    </div>
  </div>
}
