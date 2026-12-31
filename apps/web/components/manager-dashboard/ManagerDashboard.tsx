"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

import { ApiError } from "@/lib/api/http"
import { getManagerDashboard, type ManagerDashboardData } from "@/lib/api/manager-dashboard"

const money = (amountMinor: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amountMinor / 100)}`
const dateLabel = (value: string, timeZone: string) => new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone }).format(new Date(value))

function Metric({ label, value, href }: { label: string; value: string; href: string }) {
  return <Link className="rounded-xl border border-[#D9E0D8] bg-white p-4 transition-colors hover:border-[#A7BDAA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61] sm:p-5" href={href}><p className="text-sm text-[#6B7A89]">{label}</p><p className="mt-3 text-2xl font-semibold tracking-[-.035em] text-[#061B31] sm:text-3xl">{value}</p></Link>
}

export function ManagerDashboard() {
  const [data, setData] = useState<ManagerDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError("")
    getManagerDashboard().then((result) => { if (active) setData(result) })
      .catch((reason: unknown) => { if (active) setError(reason instanceof ApiError ? reason.message : "Your manager overview could not be loaded.") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [retry])

  if (loading) return <div className="space-y-6"><header><h1 className="text-3xl font-semibold tracking-[-0.035em] text-[#10233A]">Manager overview</h1></header><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div className="h-28 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" key={index} />)}</div></div>
  if (error || !data) return <section className="rounded-xl border border-[#E8B8B3] bg-white p-5" role="alert"><h2 className="text-xl font-semibold text-[#10233A]">Manager overview could not load</h2><p className="mt-2 text-sm text-[#6B7A89]">{error || "Your overview is unavailable right now."}</p><button className="mt-4 min-h-10 rounded-full border border-[#D9E0D8] px-4 text-sm font-semibold text-[#247A54]" onClick={() => setRetry((value) => value + 1)} type="button">Try again</button></section>

  const { totals } = data
  const metrics = [
    { label: "Catering packages", value: totals.packages, href: "/dashboard/manager/packages" },
    { label: "Booking requests", value: totals.totalBookingRequests, href: "/dashboard/manager/bookings" },
    { label: "Pending requests", value: totals.pendingRequests, href: "/dashboard/manager/bookings" },
    { label: "Confirmed bookings", value: totals.confirmedBookings, href: "/dashboard/manager/events" },
    { label: "Completed events", value: totals.completedEvents, href: "/dashboard/manager/events" },
    { label: "Revenue received", value: money(totals.totalRevenueReceivedMinor), href: "/dashboard/manager/payments" },
  ]

  return <div className="space-y-7">
    <header className="flex flex-col gap-4 border-b border-[#D9E0D8] pb-6 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-medium text-[#247A54]">Manager workspace</p><h1 className="mt-1 text-3xl font-semibold tracking-[-0.035em] text-[#10233A]">Your catering overview</h1><p className="mt-2 text-sm leading-6 text-[#6B7A89]">Keep track of requests, upcoming service, and verified payments.</p></div><Link className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#2B8A61] px-5 text-sm font-semibold text-white hover:bg-[#247A54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61]" href="/dashboard/manager/packages/create">Create package</Link></header>

    <section aria-label="Business summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{metrics.map((item) => <Metric href={item.href} key={item.label} label={item.label} value={item.value.toLocaleString("en-BD")} />)}</section>

    <section aria-labelledby="manager-payment-overview" className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold text-[#10233A]" id="manager-payment-overview">Payment & revenue overview</h2><p className="mt-1 text-sm text-[#6B7A89]">Only Stripe-confirmed payments count as received revenue.</p></div><Link className="text-sm font-semibold text-[#247A54] hover:underline" href="/dashboard/manager/payments">View payments</Link></div><div className="mt-4 grid gap-3 sm:grid-cols-3"><article className="rounded-lg bg-[#F3F7F2] p-4"><p className="text-xs text-[#6B7A89]">Total revenue received</p><p className="mt-2 text-xl font-semibold text-[#10233A]">{money(totals.totalRevenueReceivedMinor)}</p></article><article className="rounded-lg bg-[#F3F7F2] p-4"><p className="text-xs text-[#6B7A89]">Successful transactions</p><p className="mt-2 text-xl font-semibold text-[#10233A]">{totals.successfulTransactions.toLocaleString("en-BD")}</p></article><article className="rounded-lg bg-[#FFF8E7] p-4"><p className="text-xs text-[#6B7A89]">Completed events awaiting payment</p><p className="mt-2 text-xl font-semibold text-[#10233A]">{totals.completedAwaitingPayment.toLocaleString("en-BD")}</p><p className="mt-1 text-xs text-[#6B7A89]">{totals.pendingTransactions.toLocaleString("en-BD")} pending transactions</p></article></div></section>

    <div className="grid gap-5 xl:grid-cols-2"><section className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5"><div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold text-[#10233A]">Recent booking requests</h2><p className="mt-1 text-xs text-[#6B7A89]">Latest customer activity</p></div><Link className="text-sm font-semibold text-[#247A54] hover:underline" href="/dashboard/manager/bookings">All bookings</Link></div>{data.recentBookings.length ? <ul className="mt-3 divide-y divide-[#E8ECE7]">{data.recentBookings.map((booking) => <li className="py-3" key={booking.id}><Link className="flex items-start justify-between gap-3 rounded focus-visible:outline-2 focus-visible:outline-[#2B8A61]" href={`/dashboard/manager/bookings/${booking.id}`}><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#10233A]">{booking.customer.name} · {booking.package.name}</p><p className="mt-1 text-xs text-[#6B7A89]">{dateLabel(booking.event.date, booking.event.timeZone)} · {booking.event.guestCount} guests</p></div><span className="shrink-0 rounded-full bg-[#EEF4EE] px-2.5 py-1 text-xs font-semibold text-[#247A54]">{booking.status}</span></Link></li>)}</ul> : <p className="mt-4 rounded-lg bg-[#F8F9F5] p-4 text-sm text-[#6B7A89]">New booking requests will appear here.</p>}</section>

      <section className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5"><div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold text-[#10233A]">Completed, awaiting payment</h2><p className="mt-1 text-xs text-[#6B7A89]">{totals.completedAwaitingPayment} completed events have an unpaid balance</p></div><Link className="text-sm font-semibold text-[#247A54] hover:underline" href="/dashboard/manager/payments">Payment overview</Link></div>{data.completedAwaitingPayment.length ? <ul className="mt-3 divide-y divide-[#E8ECE7]">{data.completedAwaitingPayment.map((booking) => <li className="flex items-center justify-between gap-3 py-3" key={booking.id}><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#10233A]">{booking.customer.name} · {booking.package.name}</p><p className="mt-1 text-xs text-[#6B7A89]">{dateLabel(booking.event.date, booking.event.timeZone)}</p></div><p className="shrink-0 text-sm font-semibold text-[#10233A]">{money(booking.totalAmountMinor)}</p></li>)}</ul> : <p className="mt-4 rounded-lg bg-[#F8F9F5] p-4 text-sm text-[#6B7A89]">No completed events are awaiting payment.</p>}</section></div>
  </div>
}
