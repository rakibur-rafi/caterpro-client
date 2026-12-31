"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ApiError } from "@/lib/api/http"
import { getAdminDashboard, type AdminDashboardData } from "@/lib/api/admin-dashboard"

const money = (amountMinor: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amountMinor / 100)}`
const statusOrder = ["Pending", "Confirmed", "Preparation", "In Progress", "Completed", "Rejected", "Cancelled"]
const statusTone: Record<string, string> = { Pending: "bg-[#D5A531]", Confirmed: "bg-[#2B8A61]", Preparation: "bg-[#529477]", "In Progress": "bg-[#326B7A]", Completed: "bg-[#247A54]", Rejected: "bg-[#B85249]", Cancelled: "bg-[#8A939B]" }

function Metric({ label, value, href, detail }: { label: string; value: string; href: string; detail?: string }) {
  return <Link className="group rounded-xl border border-[#D9E0D8] bg-white p-4 transition-colors hover:border-[#9EBAA6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61] sm:p-5" href={href}>
    <p className="text-sm text-[#6B7A89]">{label}</p><p className="mt-3 text-2xl font-semibold tracking-[-.035em] text-[#061B31] sm:text-3xl">{value}</p>{detail && <p className="mt-1 text-xs text-[#6B7A89]">{detail}</p>}
  </Link>
}

function Skeleton() { return <div aria-hidden="true" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div className="h-28 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" key={index} />)}</div> }

export function AdminDashboard() {
  const [data, setData] = useState<AdminDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let active = true
    setLoading(true); setError("")
    getAdminDashboard().then((result) => { if (active) setData(result) }).catch((reason: unknown) => { if (active) setError(reason instanceof ApiError ? reason.message : "Platform statistics could not be loaded.") }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [retry])

  if (loading) return <div className="space-y-6"><header><p className="text-sm font-medium text-[#247A54]">Platform overview</p><h2 className="mt-1 text-2xl font-semibold text-[#10233A] sm:text-3xl">Dashboard</h2></header><Skeleton /></div>
  if (error || !data) return <section className="rounded-xl border border-[#E8B8B3] bg-white p-5" role="alert"><h2 className="text-xl font-semibold text-[#10233A]">Dashboard could not load</h2><p className="mt-2 text-sm text-[#6B7A89]">{error || "Platform statistics are unavailable."}</p><button className="mt-4 min-h-10 rounded-full border border-[#D9E0D8] px-4 text-sm font-semibold text-[#247A54]" onClick={() => setRetry((value) => value + 1)} type="button">Try again</button></section>

  const metrics = [
    { label: "Registered customers", value: data.totals.customers.toLocaleString("en-BD"), href: "/dashboard/admin/customers" },
    { label: "Catering managers", value: data.totals.managers.toLocaleString("en-BD"), href: "/dashboard/admin/managers" },
    { label: "Catering packages", value: data.totals.packages.toLocaleString("en-BD"), href: "/dashboard/admin/packages" },
    { label: "Bookings", value: data.totals.bookings.toLocaleString("en-BD"), href: "/dashboard/admin/bookings" },
    { label: "Completed events", value: data.totals.completedEvents.toLocaleString("en-BD"), href: "/dashboard/admin/bookings?bookingStatus=Completed" },
    { label: "Revenue received", value: money(data.totals.revenueReceivedMinor), href: "/dashboard/admin/transactions", detail: "Verified paid transactions" },
  ]
  const maxMonthly = Math.max(1, ...data.monthlyRevenue.map((item) => item.amountMinor))
  const maxStatus = Math.max(1, ...data.bookingStatusDistribution.map((item) => item.count))
  const statusCounts = new Map(data.bookingStatusDistribution.map((item) => [item.status, item.count]))
  const currentMonthLabel = data.monthlyRevenue.at(-1)?.month

  return <div className="space-y-7 sm:space-y-8">
    <header className="max-w-3xl"><p className="text-sm font-medium text-[#247A54]">Platform overview</p><h2 className="mt-1 text-2xl font-semibold tracking-[-.03em] text-[#10233A] sm:text-3xl">Dashboard</h2><p className="mt-2 text-sm leading-6 text-[#6B7A89]">Current platform counts and payment activity from CaterPro records.</p></header>
    <section aria-label="Platform statistics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{metrics.map((metric) => <Metric key={metric.label} {...metric} />)}</section>

    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)]">
      <section aria-labelledby="monthly-revenue-heading" className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="font-semibold text-[#10233A]" id="monthly-revenue-heading">Monthly revenue</h3><p className="mt-1 text-xs text-[#6B7A89]">Verified Stripe payments, shown in Tk</p></div><p className="text-sm font-semibold text-[#247A54]">{money(data.monthlyRevenue.find((item) => item.month === currentMonthLabel)?.amountMinor ?? 0)} this month</p></div>
        <div aria-label="Monthly revenue bar chart" className="mt-6 grid h-48 grid-cols-6 items-end gap-2 sm:grid-cols-12 sm:gap-3" role="img">{data.monthlyRevenue.map((item) => { const height = item.amountMinor === 0 ? 2 : Math.max(7, Math.round((item.amountMinor / maxMonthly) * 100)); const labelDate = new Date(`${item.month}-01T12:00:00Z`); const label = new Intl.DateTimeFormat("en", { month: "short" }).format(labelDate); return <div className="flex h-full min-w-0 flex-col items-center justify-end gap-2" key={item.month} title={`${labelDate.toLocaleString("en", { month: "long", year: "numeric" })}: ${money(item.amountMinor)}`}><span aria-hidden="true" className={`w-full max-w-7 rounded-t-md ${item.amountMinor > 0 ? "bg-[#2B8A61]" : "bg-[#D9E0D8]"}`} style={{ height: `${height}%` }} /><span className="text-[10px] text-[#6B7A89]">{label}</span></div> })}</div>
        <ul className="sr-only">{data.monthlyRevenue.map((item) => <li key={item.month}>{new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${item.month}-01T12:00:00Z`))}: {money(item.amountMinor)} from {item.transactionCount} paid transactions</li>)}</ul>
        <p className="mt-3 text-xs leading-5 text-[#6B7A89]">Revenue uses successful payment records only. Each bar represents one month in Dhaka time.</p>
      </section>

      <section aria-labelledby="booking-status-heading" className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5"><h3 className="font-semibold text-[#10233A]" id="booking-status-heading">Booking statuses</h3><p className="mt-1 text-xs text-[#6B7A89]">All recorded booking requests</p><ul className="mt-5 space-y-3">{statusOrder.map((status) => { const count = statusCounts.get(status) ?? 0; return <li className="flex items-center gap-3" key={status}><span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${statusTone[status]}`} /><span className="w-24 shrink-0 text-xs text-[#526174]">{status}</span><div aria-hidden="true" className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[#EEF1ED]"><div className={`h-full rounded-full ${statusTone[status]}`} style={{ width: `${(count / maxStatus) * 100}%` }} /></div><span className="w-8 text-right text-xs font-semibold text-[#10233A]">{count}</span></li> })}</ul></section>
    </div>

    <div className="grid gap-4 xl:grid-cols-2">
      <section className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5"><div className="flex items-center justify-between gap-3"><div><h3 className="font-semibold text-[#10233A]">Popular packages</h3><p className="mt-1 text-xs text-[#6B7A89]">Most booking requests</p></div><Link className="text-sm font-semibold text-[#247A54] hover:underline" href="/dashboard/admin/packages">All packages</Link></div>{data.popularPackages.length ? <ol className="mt-4 divide-y divide-[#E8ECE7]">{data.popularPackages.map((item, index) => <li className="flex items-center gap-3 py-3" key={`${item.packageId}-${item.packageName}`}><span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#EEF4EE] text-xs font-semibold text-[#247A54]">{index + 1}</span><span className="min-w-0 flex-1 truncate text-sm font-medium text-[#10233A]">{item.packageName}</span><span className="shrink-0 text-xs text-[#6B7A89]">{item.bookingCount} bookings</span></li>)}</ol> : <p className="py-8 text-center text-sm text-[#6B7A89]">Booking activity will appear here.</p>}</section>
      <section className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5"><div className="flex items-center justify-between gap-3"><div><h3 className="font-semibold text-[#10233A]">Bookings by manager</h3><p className="mt-1 text-xs text-[#6B7A89]">Total platform booking requests</p></div><Link className="text-sm font-semibold text-[#247A54] hover:underline" href="/dashboard/admin/managers">All managers</Link></div>{data.managerBookingCounts.length ? <ol className="mt-4 divide-y divide-[#E8ECE7]">{data.managerBookingCounts.map((item) => <li className="flex items-center justify-between gap-3 py-3" key={item.managerId}><span className="truncate text-sm font-medium text-[#10233A]">{item.managerName}</span><span className="shrink-0 rounded-full bg-[#EEF4EE] px-3 py-1 text-xs font-semibold text-[#247A54]">{item.bookingCount} bookings</span></li>)}</ol> : <p className="py-8 text-center text-sm text-[#6B7A89]">Manager activity will appear here.</p>}</section>
    </div>

    <section className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="font-semibold text-[#10233A]">Completed, awaiting payment</h3><p className="mt-1 text-xs text-[#6B7A89]">Completed events that have not been paid yet</p></div><Link className="text-sm font-semibold text-[#247A54] hover:underline" href="/dashboard/admin/transactions?status=Pending">View transactions</Link></div>{data.completedAwaitingPayment.length ? <div className="mt-4 grid gap-3 md:grid-cols-2">{data.completedAwaitingPayment.map((booking) => <article className="rounded-lg border border-[#D9E0D8] p-3.5" key={booking.id}><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#10233A]">{booking.package.name}</p><p className="mt-1 truncate text-xs text-[#6B7A89]">{booking.customer.name} · {booking.manager.name}</p></div><span className="shrink-0 rounded-full bg-[#FFF4D6] px-2.5 py-1 text-[11px] font-semibold text-[#805B00]">Awaiting payment</span></div><div className="mt-3 flex items-center justify-between gap-3"><p className="text-sm font-bold text-[#061B31]">{money(booking.totalAmountMinor)}</p><Link className="text-xs font-semibold text-[#247A54] hover:underline" href={`/dashboard/admin/bookings/${booking.id}`}>Review booking</Link></div></article>)}</div> : <p className="mt-4 rounded-lg bg-[#F8F9F5] p-4 text-sm text-[#6B7A89]">No completed bookings are awaiting payment.</p>}</section>
  </div>
}
