import { notFound } from "next/navigation"
import type { DashboardRole } from "@/components/dashboard-shell"
import { CustomerDashboard } from "@/components/customer-dashboard/CustomerDashboard"
import { AdminDashboard } from "@/components/admin-dashboard/AdminDashboard"
import { ManagerDashboard } from "@/components/manager-dashboard/ManagerDashboard"

const roleCopy: Record<DashboardRole, { title: string; message: string }> = {
  customer: { title: "Your events, all in one place", message: "Your bookings, payments, and saved details will appear here." },
  manager: { title: "Your catering workspace", message: "Your packages, upcoming events, and booking activity will appear here." },
  admin: { title: "Platform overview", message: "Account, package, booking, and transaction activity will appear here." },
}

export default async function DashboardHome({ params }: { params: Promise<{ workspace: string }> }) {
  const { workspace } = await params
  if (!(workspace in roleCopy)) notFound()
  if (workspace === "customer") return <CustomerDashboard />
  if (workspace === "manager") return <ManagerDashboard />
  if (workspace === "admin") return <AdminDashboard />
  const content = roleCopy[workspace as DashboardRole]

  return <div className="space-y-6">
    <div><p className="text-sm font-medium text-[#247A54]">Overview</p><h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#10233A] sm:text-3xl">{content.title}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#6B7A89]">{content.message}</p></div>
    <section aria-label="Dashboard status" className="rounded-xl border border-[#D9E0D8] bg-white p-5 sm:p-7">
      <div className="flex items-start gap-3"><span aria-hidden="true" className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-[#DFF3E5] text-[#247A54]"><svg className="size-[18px]" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></svg></span><div><h3 className="text-sm font-semibold text-[#10233A]">Workspace ready</h3><p className="mt-1 max-w-2xl text-sm leading-6 text-[#6B7A89]">Dashboard data will appear here when the connected services are in place.</p></div></div>
    </section>
  </div>
}
