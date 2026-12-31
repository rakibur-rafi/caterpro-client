"use client"

import Link from "next/link"
import { useEffect, useState, type FormEvent } from "react"
import { toast } from "sonner"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { getAdminBookings } from "@/lib/api/admin-bookings"
import type { Booking, BookingStatus, PaymentStatus } from "@/lib/api/bookings"
import { getAdminManagers, type AdminManager } from "@/lib/api/admin-managers"

const PAGE_SIZE = 12
const bookingStatuses: BookingStatus[] = ["Pending", "Confirmed", "Preparation", "In Progress", "Completed", "Rejected", "Cancelled"]
const paymentStatuses: PaymentStatus[] = ["Pending", "Paid", "Failed", "Refunded"]
const money = (amountMinor: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amountMinor / 100)}`
const eventDate = (booking: Booking) => new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: booking.event.timeZone }).format(new Date(booking.event.date))

export function AdminBookings({ initialBookingStatus = "", initialManagerId = "" }: { initialBookingStatus?: string; initialManagerId?: string }) {
  const safeInitialBookingStatus = bookingStatuses.includes(initialBookingStatus as BookingStatus) ? initialBookingStatus as BookingStatus : ""
  const [rows, setRows] = useState<Booking[]>([])
  const [managers, setManagers] = useState<AdminManager[]>([])
  const [customerQuery, setCustomerQuery] = useState("")
  const [managerId, setManagerId] = useState(initialManagerId)
  const [date, setDate] = useState("")
  const [bookingStatus, setBookingStatus] = useState(safeInitialBookingStatus)
  const [paymentStatus, setPaymentStatus] = useState("")
  const [filters, setFilters] = useState({ search: "", managerId: initialManagerId, eventDate: "", bookingStatus: safeInitialBookingStatus as BookingStatus | "", paymentStatus: "" as PaymentStatus | "" })
  const [page, setPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => { let active = true; getAdminManagers({ page: 1, limit: 100 }).then((result) => { if (active) setManagers(result.data) }).catch(() => { if (active) toast.error("Manager filter options could not be loaded.") }); return () => { active = false } }, [])
  useEffect(() => {
    let active = true
    setLoading(true); setFailed(false)
    getAdminBookings({ ...filters, page, limit: PAGE_SIZE }).then((result) => { if (active) { setRows(result.data); setTotalItems(result.meta?.totalItems ?? result.data.length); setTotalPages(result.meta?.totalPages ?? 1) } }).catch((error: unknown) => { if (active) { setFailed(true); toast.error(error instanceof Error ? error.message : "Bookings could not be loaded.") } }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [filters, page, retry])

  function apply(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setPage(1); setFilters({ search: customerQuery.trim(), managerId, eventDate: date, bookingStatus: bookingStatus as BookingStatus | "", paymentStatus: paymentStatus as PaymentStatus | "" }) }
  function clear() { setCustomerQuery(""); setManagerId(""); setDate(""); setBookingStatus(""); setPaymentStatus(""); setPage(1); setFilters({ search: "", managerId: "", eventDate: "", bookingStatus: "", paymentStatus: "" }) }

  return <div className="space-y-6">
    <header><p className="text-sm font-medium text-[#247A54]">Platform operations</p><h2 className="mt-1 text-2xl font-semibold tracking-[-.03em] text-[#10233A] sm:text-3xl">All bookings</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#6B7A89]">Search and review bookings across customers, managers, event dates, and payment states.</p></header>
    <section className="rounded-xl border border-[#D9E0D8] bg-white p-3 sm:p-4"><form className="grid gap-2 sm:grid-cols-2 xl:grid-cols-6" onSubmit={apply}>
      <label className="sr-only" htmlFor="booking-customer-search">Customer name</label><Input id="booking-customer-search" onChange={(event) => setCustomerQuery(event.target.value)} placeholder="Customer name" value={customerQuery} />
      <label className="sr-only" htmlFor="booking-manager-filter">Manager</label><Select onValueChange={(value) => setManagerId(value === "all" ? "" : value ?? "")} value={managerId || "all"}><SelectTrigger id="booking-manager-filter" className="min-h-11"><SelectValue placeholder="All managers" /></SelectTrigger><SelectContent><SelectItem value="all">All managers</SelectItem>{managers.map((manager) => <SelectItem key={manager.id} value={manager.id}>{manager.name}</SelectItem>)}</SelectContent></Select>
      <label className="sr-only" htmlFor="booking-event-date">Event date</label><Input id="booking-event-date" onChange={(event) => setDate(event.target.value)} type="date" value={date} />
      <label className="sr-only" htmlFor="booking-status-filter">Booking status</label><Select onValueChange={(value) => setBookingStatus(value === "all" ? "" : value ?? "")} value={bookingStatus || "all"}><SelectTrigger id="booking-status-filter" className="min-h-11"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All booking statuses</SelectItem>{bookingStatuses.map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select>
      <label className="sr-only" htmlFor="booking-payment-filter">Payment status</label><Select onValueChange={(value) => setPaymentStatus(value === "all" ? "" : value ?? "")} value={paymentStatus || "all"}><SelectTrigger id="booking-payment-filter" className="min-h-11"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All payment statuses</SelectItem>{paymentStatuses.map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select>
      <div className="flex gap-2"><Button className="min-h-11 flex-1 rounded-lg bg-[#2B8A61] text-white hover:bg-[#247A54]" type="submit">Apply</Button><Button className="min-h-11 rounded-lg" onClick={clear} type="button" variant="outline">Clear</Button></div>
    </form></section>
    <section aria-live="polite" className="space-y-3"><div className="flex items-center justify-between"><p className="text-sm text-[#6B7A89]">{loading ? "Loading bookings…" : `${totalItems} ${totalItems === 1 ? "booking" : "bookings"}`}</p>{!loading && <p className="text-xs text-[#6B7A89]">Page {page} of {totalPages}</p>}</div>
      {loading ? <div aria-label="Loading bookings" className="grid gap-3" role="status">{[0,1,2].map((index) => <div className="h-28 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" key={index} />)}</div> : failed ? <div className="rounded-xl border border-[#D9E0D8] bg-white p-8 text-center"><h3 className="font-semibold text-[#10233A]">Bookings could not load</h3><Button className="mt-4" onClick={() => setRetry((value) => value + 1)} variant="outline">Try again</Button></div> : rows.length ? <><div className="grid gap-3 md:hidden">{rows.map((booking) => <article className="rounded-xl border border-[#D9E0D8] bg-white p-4" key={booking.id}><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#10233A]">{booking.package.name}</p><p className="mt-1 truncate text-xs text-[#6B7A89]">{booking.customer.name} · {booking.manager.name}</p></div><span className="rounded-full bg-[#EEF4EE] px-2.5 py-1 text-xs font-semibold text-[#247A54]">{booking.status}</span></div><div className="mt-3 grid grid-cols-2 gap-2 text-xs"><div><p className="text-[#6B7A89]">Event</p><p className="mt-1 font-medium text-[#10233A]">{eventDate(booking)}</p></div><div><p className="text-[#6B7A89]">Booking amount</p><p className="mt-1 font-semibold text-[#10233A]">{money(booking.totalAmountMinor)}</p></div><div><p className="text-[#6B7A89]">Payment</p><p className="mt-1 font-medium text-[#10233A]">{booking.paymentStatus}</p></div></div><Link className="mt-3 inline-flex min-h-10 items-center text-sm font-semibold text-[#247A54] hover:underline" href={`/dashboard/admin/bookings/${booking.id}`}>View complete details</Link></article>)}</div>
        <div className="hidden overflow-x-auto rounded-xl border border-[#D9E0D8] bg-white md:block"><table className="w-full min-w-[900px] text-left"><thead className="bg-[#F0F3EE] text-xs text-[#6B7A89]"><tr><th className="px-4 py-3">Booking</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Manager</th><th className="px-4 py-3">Event date</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Booking status</th><th className="px-4 py-3">Payment status</th><th className="px-4 py-3" /></tr></thead><tbody className="divide-y divide-[#E8ECE7]">{rows.map((booking) => <tr className="text-sm hover:bg-[#FAFBF8]" key={booking.id}><td className="px-4 py-3.5 font-medium text-[#10233A]">#{booking.id.slice(-8).toUpperCase()}</td><td className="px-4 py-3.5"><p className="font-medium text-[#10233A]">{booking.customer.name}</p><p className="text-xs text-[#6B7A89]">{booking.customer.email}</p></td><td className="px-4 py-3.5 text-[#526174]">{booking.manager.name}</td><td className="px-4 py-3.5 text-[#526174]">{eventDate(booking)}</td><td className="px-4 py-3.5 font-semibold text-[#10233A]">{money(booking.totalAmountMinor)}</td><td className="px-4 py-3.5">{booking.status}</td><td className="px-4 py-3.5">{booking.paymentStatus === "Pending" && booking.status === "Completed" ? "Awaiting payment" : booking.paymentStatus}</td><td className="px-4 py-3.5 text-right"><Link className="font-semibold text-[#247A54] hover:underline" href={`/dashboard/admin/bookings/${booking.id}`}>Details</Link></td></tr>)}</tbody></table></div>
        {totalPages > 1 && <div className="flex flex-col items-center justify-between gap-3 border-t border-[#D9E0D8] pt-4 sm:flex-row"><p className="text-xs text-[#6B7A89]">Showing {Math.min((page - 1) * PAGE_SIZE + 1, totalItems)}–{Math.min(page * PAGE_SIZE, totalItems)} of {totalItems}</p><div className="flex w-full gap-2 sm:w-auto"><Button className="min-h-11 flex-1 rounded-lg sm:flex-none" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} variant="outline">Previous</Button><Button className="min-h-11 flex-1 rounded-lg sm:flex-none" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)} variant="outline">Next</Button></div></div>}</> : <div className="rounded-xl border border-dashed border-[#AAB8AE] bg-white px-5 py-12 text-center"><h3 className="font-semibold text-[#10233A]">No bookings found</h3><p className="mt-2 text-sm text-[#6B7A89]">Try changing the search or filters.</p></div>}
    </section>
  </div>
}
