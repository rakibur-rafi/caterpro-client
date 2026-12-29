"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { ApiError } from "@/lib/api/http"
import { getManagerBookings, getManagerEvents, type Booking, type BookingStatus } from "@/lib/api/bookings"
import { transitionBooking } from "@/lib/actions/bookings"

const money = (amountMinor: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amountMinor / 100)}`
const dateLabel = (value: string, timeZone: string) => new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone }).format(new Date(value))
const nextStage: Partial<Record<BookingStatus, BookingStatus>> = { Confirmed: "Preparation", Preparation: "In Progress", "In Progress": "Completed" }

export function ManagerBookings({ events = false }: { events?: boolean }) {
  const [rows, setRows] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [busyId, setBusyId] = useState("")
  const [retry, setRetry] = useState(0)
  useEffect(() => { let active = true; setLoading(true); const load = events ? getManagerEvents : getManagerBookings; load().then((result) => { if (active) setRows(result.data) }).catch((reason: unknown) => { if (active) setError(reason instanceof ApiError ? reason.message : "Bookings could not be loaded.") }).finally(() => { if (active) setLoading(false) }); return () => { active = false } }, [events, retry])
  async function update(booking: Booking, status: BookingStatus) {
    setBusyId(booking.id)
    const toastId = toast.loading(status === "Confirmed" ? "Confirming booking…" : status === "Rejected" ? "Declining booking…" : `Updating event to ${status}…`)
    try { const saved = await transitionBooking(booking.id, status); setRows((current) => current.map((row) => row.id === saved.id ? saved : row)); toast.success(`Booking ${status.toLowerCase()}.`, { id: toastId }) }
    catch (reason) { toast.error(reason instanceof ApiError ? reason.message : "The booking could not be updated.", { id: toastId }) }
    finally { setBusyId("") }
  }
  return <div className="space-y-6"><header><p className="text-sm font-medium text-[#247A54]">Manager workspace</p><h2 className="mt-1 text-2xl font-semibold tracking-[-.03em] text-[#10233A]">{events ? "Manage confirmed events" : "Booking requests"}</h2><p className="mt-2 text-sm text-[#6B7A89]">{events ? "Track service progress and mark an event complete after delivery." : "Review customer requests and accept or reject pending bookings."}</p></header>
    {error ? <div className="rounded-xl border border-[#E8B8B3] bg-white p-5" role="alert"><p className="text-sm text-[#8D2B22]">{error}</p><button className="mt-3 text-sm font-semibold text-[#247A54] underline" onClick={() => { setError(""); setRetry((value) => value + 1) }} type="button">Try again</button></div> : loading ? <div className="grid gap-3">{[1, 2, 3].map((item) => <div className="h-40 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" key={item} />)}</div> : rows.length ? <div className="space-y-3">{rows.map((booking) => { const progress = nextStage[booking.status]; const pending = booking.status === "Pending"; return <article className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5" key={booking.id}><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-base font-semibold text-[#10233A]">{booking.customer.name} · {booking.package.name}</h3><p className="mt-1 text-sm text-[#6B7A89]">{booking.event.type || "Event"} · {dateLabel(booking.event.date, booking.event.timeZone)} · {booking.event.guestCount} guests</p></div><span className="rounded-full bg-[#EEF4EE] px-3 py-1 text-xs font-semibold text-[#247A54]">{booking.status}</span></div><div className="mt-4 grid gap-3 border-t border-[#E8ECE7] pt-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"><div className="grid gap-3 text-sm sm:grid-cols-2"><div><p className="text-xs text-[#6B7A89]">Event location</p><p className="mt-1 font-medium text-[#10233A]">{booking.event.location}</p></div><div><p className="text-xs text-[#6B7A89]">Booking amount</p><p className="mt-1 font-semibold text-[#10233A]">{money(booking.totalAmountMinor)}</p></div></div><div className="flex flex-wrap gap-2"><Link className="inline-flex min-h-10 items-center rounded-full border border-[#D9E0D8] px-4 text-sm font-semibold text-[#247A54]" href={`/dashboard/manager/bookings/${booking.id}`}>View details</Link>{!events && pending && <><button className="min-h-10 rounded-full bg-[#2B8A61] px-4 text-sm font-semibold text-white disabled:opacity-50" disabled={busyId === booking.id} onClick={() => update(booking, "Confirmed")} type="button">Accept</button><button className="min-h-10 rounded-full border border-[#E8B8B3] px-4 text-sm font-semibold text-[#9E3027] disabled:opacity-50" disabled={busyId === booking.id} onClick={() => update(booking, "Rejected")} type="button">Reject</button></>}{events && progress && <button className="min-h-10 rounded-full bg-[#2B8A61] px-4 text-sm font-semibold text-white disabled:opacity-50" disabled={busyId === booking.id} onClick={() => update(booking, progress)} type="button">Mark {progress}</button>}</div></div></article> })}</div> : <div className="rounded-xl border border-dashed border-[#BFCBBF] bg-white p-10 text-center"><h3 className="font-semibold text-[#10233A]">{events ? "No confirmed events" : "No booking requests"}</h3><p className="mt-2 text-sm text-[#6B7A89]">New customer activity will appear here.</p></div>}
  </div>
}
