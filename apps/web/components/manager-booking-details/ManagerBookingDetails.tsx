"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { ApiError } from "@/lib/api/http"
import { getBooking, type Booking, type BookingStatus } from "@/lib/api/bookings"
import { transitionBooking } from "@/lib/actions/bookings"

const money = (amountMinor: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amountMinor / 100)}`
const nextStage: Partial<Record<BookingStatus, BookingStatus>> = { Confirmed: "Preparation", Preparation: "In Progress", "In Progress": "Completed" }

export function ManagerBookingDetails({ id }: { id: string }) {
  const [booking, setBooking] = useState<Booking | null>(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [retry, setRetry] = useState(0)
  useEffect(() => { let active = true; getBooking(id).then((value) => { if (active) setBooking(value) }).catch((reason: unknown) => { if (active) setError(reason instanceof ApiError ? reason.message : "Booking details could not be loaded.") }); return () => { active = false } }, [id, retry])
  async function update(status: BookingStatus) {
    if (!booking) return
    setBusy(true); const toastId = toast.loading(`Updating booking to ${status}…`)
    try { const result = await transitionBooking(booking.id, status); setBooking(result); toast.success(`Booking ${status.toLowerCase()}.`, { id: toastId }) }
    catch (reason) { toast.error(reason instanceof ApiError ? reason.message : "The booking could not be updated.", { id: toastId }) }
    finally { setBusy(false) }
  }
  if (!booking) return error ? <div className="rounded-xl border border-[#E8B8B3] bg-white p-5" role="alert"><p className="text-sm text-[#8D2B22]">{error}</p><button className="mt-3 text-sm font-semibold text-[#247A54] underline" onClick={() => { setError(""); setRetry((value) => value + 1) }} type="button">Try again</button></div> : <div className="h-72 animate-pulse rounded-xl bg-white" />
  const progress = nextStage[booking.status]
  return <div className="mx-auto max-w-5xl space-y-6"><header><Link className="text-sm font-semibold text-[#247A54] hover:underline" href="/dashboard/manager/bookings">← Booking requests</Link><div className="mt-4 flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm text-[#6B7A89]">Customer booking</p><h2 className="mt-1 text-2xl font-semibold text-[#10233A]">{booking.package.name}</h2></div><span className="rounded-full bg-[#EEF4EE] px-3 py-1.5 text-sm font-semibold text-[#247A54]">{booking.status}</span></div></header>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]"><section className="space-y-5"><div className="rounded-xl border border-[#D9E0D8] bg-white p-5"><h3 className="font-semibold text-[#10233A]">Customer and event</h3><dl className="mt-4 grid gap-4 sm:grid-cols-2"><div><dt className="text-xs text-[#6B7A89]">Customer</dt><dd className="mt-1 text-sm font-medium text-[#10233A]">{booking.customer.name}</dd></div><div><dt className="text-xs text-[#6B7A89]">Email</dt><dd className="mt-1 text-sm font-medium text-[#10233A]">{booking.customer.email}</dd></div><div><dt className="text-xs text-[#6B7A89]">Event type</dt><dd className="mt-1 text-sm font-medium text-[#10233A]">{booking.event.type || "Not provided"}</dd></div><div><dt className="text-xs text-[#6B7A89]">Date</dt><dd className="mt-1 text-sm font-medium text-[#10233A]">{new Intl.DateTimeFormat("en-BD", { dateStyle: "full", timeZone: booking.event.timeZone }).format(new Date(booking.event.date))}</dd></div><div><dt className="text-xs text-[#6B7A89]">Location</dt><dd className="mt-1 text-sm font-medium text-[#10233A]">{booking.event.location}</dd></div><div><dt className="text-xs text-[#6B7A89]">Guests</dt><dd className="mt-1 text-sm font-medium text-[#10233A]">{booking.event.guestCount}</dd></div><div className="sm:col-span-2"><dt className="text-xs text-[#6B7A89]">Special instructions</dt><dd className="mt-1 whitespace-pre-line text-sm text-[#10233A]">{booking.event.instructions || "None provided."}</dd></div></dl></div>
      <div className="rounded-xl border border-[#D9E0D8] bg-white p-5"><div className="flex items-center justify-between gap-3"><h3 className="font-semibold text-[#10233A]">Selected package</h3><Link className="text-sm font-semibold text-[#247A54] hover:underline" href={`/packages/${booking.package.id}`}>View package</Link></div><p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#6B7A89]">{booking.package.description}</p><p className="mt-4 text-xs font-semibold text-[#247A54]">Included menu items</p><ul className="mt-2 divide-y divide-[#E8ECE7]">{booking.package.menuItems.map((item, index) => <li className="py-3" key={item.id ?? `${item.name}-${index}`}><p className="text-sm font-medium text-[#10233A]">{item.name} <span className="ml-2 text-xs font-normal text-[#247A54]">{item.foodCategory}</span></p>{item.description && <p className="mt-1 text-xs text-[#6B7A89]">{item.description}</p>}</li>)}</ul></div></section>
      <aside className="space-y-4"><section className="rounded-xl border border-[#D9E0D8] bg-white p-5"><h3 className="font-semibold text-[#10233A]">Fixed booking amount</h3><p className="mt-3 text-sm text-[#6B7A89]">{money(booking.pricePerPersonMinor)} × {booking.event.guestCount} guests</p><p className="mt-1 text-xl font-bold text-[#061B31]">{money(booking.totalAmountMinor)}</p><p className="mt-3 text-xs leading-5 text-[#6B7A89]">This amount is set by the package price and cannot be changed for this booking.</p></section><section className="rounded-xl border border-[#D9E0D8] bg-white p-5"><h3 className="font-semibold text-[#10233A]">Payment status</h3><p className="mt-2 text-sm text-[#6B7A89]">{booking.paymentStatus}</p>{progress && <button className="mt-4 min-h-11 w-full rounded-full bg-[#2B8A61] px-4 text-sm font-semibold text-white disabled:opacity-50" disabled={busy} onClick={() => update(progress)} type="button">{busy ? "Updating…" : `Mark ${progress}`}</button>}</section>{booking.status === "Pending" && <div className="grid gap-2"><button className="min-h-11 rounded-full bg-[#2B8A61] px-4 text-sm font-semibold text-white disabled:opacity-50" disabled={busy} onClick={() => update("Confirmed")} type="button">Accept request</button><button className="min-h-11 rounded-full border border-[#E8B8B3] bg-white px-4 text-sm font-semibold text-[#9E3027] disabled:opacity-50" disabled={busy} onClick={() => update("Rejected")} type="button">Reject request</button></div>}</aside>
    </div>
  </div>
}
