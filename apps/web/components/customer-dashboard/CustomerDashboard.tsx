"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ApiError } from "@/lib/api/http"
import { getCustomerDashboard, type Booking, type CustomerDashboardData } from "@/lib/api/bookings"

const money = (amountMinor: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amountMinor / 100)}`
const dateLabel = (value: string, timeZone: string) => new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone }).format(new Date(value))
const statusTone: Record<string, string> = { Pending: "bg-[#FFF4D6] text-[#805B00]", Confirmed: "bg-[#E8F2FF] text-[#1F5C9B]", Preparation: "bg-[#E8F2FF] text-[#1F5C9B]", "In Progress": "bg-[#E8F2FF] text-[#1F5C9B]", Completed: "bg-[#DFF3E5] text-[#247A54]", Rejected: "bg-[#FCE9E7] text-[#9E3027]", Cancelled: "bg-[#EEF0EE] text-[#526174]" }

function RecentBooking({ booking }: { booking: Booking }) {
  return <Link className="block rounded-xl border border-[#D9E0D8] bg-white p-4 transition-colors hover:border-[#9FB7A7] focus-visible:outline-2 focus-visible:outline-[#2B8A61] sm:p-5" href={`/dashboard/customer/bookings/${booking.id}`}><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold text-[#10233A]">{booking.package.name}</h3><p className="mt-1 text-sm text-[#6B7A89]">{dateLabel(booking.event.date, booking.event.timeZone)} · {booking.event.guestCount} guests</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusTone[booking.status] ?? "bg-[#EEF0EE] text-[#526174]"}`}>{booking.status}</span></div><p className="mt-3 text-sm font-semibold text-[#10233A]">Total {money(booking.totalAmountMinor)} <span className="font-normal text-[#6B7A89]">· Payment {booking.paymentStatus}</span></p></Link>
}

export function CustomerDashboard() {
  const [data, setData] = useState<CustomerDashboardData | null>(null)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  useEffect(() => { let active = true; getCustomerDashboard().then((value) => { if (active) setData(value) }).catch((reason: unknown) => { if (active) setError(reason instanceof ApiError ? reason.message : "Your dashboard could not be loaded.") }); return () => { active = false } }, [retry])
  if (error) return <section className="rounded-xl border border-[#E8B8B3] bg-white p-5" role="alert"><p className="text-sm text-[#8D2B22]">{error}</p><button className="mt-3 text-sm font-semibold text-[#247A54] underline" onClick={() => { setError(""); setRetry((value) => value + 1) }} type="button">Try again</button></section>
  if (!data) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{Array.from({ length: 5 }, (_, index) => <div className="h-28 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" key={index} />)}</div>
  const metrics = [{ label: "Total bookings", value: data.totalBookings }, { label: "Pending requests", value: data.pendingRequests }, { label: "Confirmed bookings", value: data.confirmedBookings }, { label: "Completed events", value: data.completedEvents }, { label: "Total amount paid", value: money(data.totalAmountPaidMinor) }]
  return <div className="space-y-8"><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-medium text-[#247A54]">Your account</p><h2 className="mt-1 text-2xl font-semibold tracking-[-.03em] text-[#10233A] sm:text-3xl">Your events, all in one place</h2><p className="mt-2 text-sm text-[#6B7A89]">Follow your requests and get ready for the next gathering.</p></div><Link className="inline-flex min-h-11 items-center rounded-full bg-[#2B8A61] px-5 text-sm font-semibold text-white hover:bg-[#247A54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61]" href="/dashboard/customer/packages">Explore packages</Link></header>
    <section aria-label="Booking summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{metrics.map((metric) => <article className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5" key={metric.label}><p className="text-xs font-medium text-[#6B7A89]">{metric.label}</p><p className="mt-2 text-2xl font-semibold tracking-[-.03em] text-[#10233A]">{metric.value}</p></article>)}</section>
    <section aria-labelledby="recent-bookings-heading"><div className="mb-4 flex items-end justify-between gap-3"><div><h3 className="text-lg font-semibold text-[#10233A]" id="recent-bookings-heading">Recent bookings</h3><p className="mt-1 text-sm text-[#6B7A89]">Your latest requests and event updates.</p></div><Link className="text-sm font-semibold text-[#247A54] hover:underline" href="/dashboard/customer/bookings">View all</Link></div>{data.recentBookings.length ? <div className="grid gap-3">{data.recentBookings.map((booking) => <RecentBooking booking={booking} key={booking.id} />)}</div> : <div className="rounded-xl border border-dashed border-[#BFCBBF] bg-white p-8 text-center"><p className="font-semibold text-[#10233A]">No bookings yet</p><p className="mt-1 text-sm text-[#6B7A89]">Browse packages to start planning your event.</p><Link className="mt-4 inline-flex min-h-10 items-center rounded-full bg-[#2B8A61] px-4 text-sm font-semibold text-white" href="/dashboard/customer/packages">Explore packages</Link></div>}</section>
  </div>
}
