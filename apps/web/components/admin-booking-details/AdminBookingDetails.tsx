"use client"

import Link from "next/link"
import { useEffect, useState, type FormEvent } from "react"
import { toast } from "sonner"
import { ApiError } from "@/lib/api/http"
import { getAdminBooking } from "@/lib/api/admin-bookings"
import { cancelAdminBooking } from "@/lib/actions/admin-bookings"
import type { Booking } from "@/lib/api/bookings"

const money = (amountMinor: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amountMinor / 100)}`
const dateLabel = (value: string, zone: string) => new Intl.DateTimeFormat("en", { dateStyle: "full", timeStyle: "short", timeZone: zone }).format(new Date(value))
const canAdminCancel = (booking: Booking) => booking.paymentStatus !== "Paid" && !["Completed", "Rejected", "Cancelled"].includes(booking.status)

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <div><dt className="text-xs font-medium text-[#6B7A89]">{label}</dt><dd className="mt-1 break-words text-sm leading-5 text-[#10233A]">{children}</dd></div> }

export function AdminBookingDetails({ id }: { id: string }) {
  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [reason, setReason] = useState("")
  const [saving, setSaving] = useState(false)
  const [retry, setRetry] = useState(0)
  useEffect(() => { let active = true; setLoading(true); setError(""); getAdminBooking(id).then((value) => { if (active) setBooking(value) }).catch((cause: unknown) => { if (active) setError(cause instanceof ApiError ? cause.message : "Booking details could not be loaded.") }).finally(() => { if (active) setLoading(false) }); return () => { active = false } }, [id, retry])

  async function cancel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!booking || reason.trim().length < 5) return
    setSaving(true); const toastId = toast.loading("Cancelling booking…")
    try { const updated = await cancelAdminBooking(booking.id, reason.trim()); setBooking(updated); setReason(""); toast.success("Booking cancelled and the reason was recorded.", { id: toastId }) }
    catch (cause) { toast.error(cause instanceof ApiError ? cause.message : "Booking could not be cancelled.", { id: toastId }) }
    finally { setSaving(false) }
  }

  if (loading) return <div aria-label="Loading booking details" className="h-96 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" role="status" />
  if (error || !booking) return <section className="rounded-xl border border-[#D9E0D8] bg-white p-6"><p className="text-sm text-[#8D2B22]">{error || "Booking could not be found."}</p><button className="mt-4 rounded-lg border border-[#D9E0D8] px-4 py-2 text-sm font-semibold text-[#247A54]" onClick={() => setRetry((value) => value + 1)} type="button">Try again</button></section>

  return <div className="mx-auto max-w-5xl space-y-5"><Link className="inline-flex min-h-10 items-center text-sm font-semibold text-[#247A54] hover:underline" href="/dashboard/admin/bookings">← All bookings</Link>
    <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-sm text-[#6B7A89]">Booking #{booking.id.slice(-8).toUpperCase()}</p><h2 className="mt-1 text-2xl font-semibold tracking-[-.03em] text-[#10233A] sm:text-3xl">{booking.package.name}</h2><p className="mt-2 text-sm text-[#6B7A89]">Created {dateLabel(booking.createdAt, "Asia/Dhaka")}</p></div><div className="flex flex-wrap gap-2"><span className="rounded-full bg-[#EEF4EE] px-3 py-1.5 text-xs font-semibold text-[#247A54]">{booking.status}</span><span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${booking.paymentStatus === "Paid" ? "bg-[#DFF3E5] text-[#247A54]" : booking.paymentStatus === "Failed" ? "bg-[#FCE9E7] text-[#9E3027]" : "bg-[#FFF4D6] text-[#805B00]"}`}>{booking.paymentStatus === "Pending" && booking.status === "Completed" ? "Awaiting payment" : booking.paymentStatus}</span></div></header>

    <section className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(18rem,1fr)]"><article className="rounded-xl border border-[#D9E0D8] bg-white p-5 sm:p-6"><h3 className="font-semibold text-[#10233A]">Event details</h3><dl className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2"><Field label="Event date">{dateLabel(booking.event.date, booking.event.timeZone)}</Field><Field label="Event type">{booking.event.type || "Not specified"}</Field><Field label="Location">{booking.event.location}</Field><Field label="Guest count">{booking.event.guestCount}</Field><Field label="Customer contact">{booking.event.contact || "Not provided"}</Field><Field label="Special instructions">{booking.event.instructions || "None"}</Field></dl><div className="mt-5 border-t border-[#E8ECE7] pt-4"><p className="text-xs text-[#6B7A89]">Package snapshot</p><p className="mt-1 font-medium text-[#10233A]">{booking.package.name}</p><p className="mt-1 text-sm text-[#6B7A89]">{booking.package.categoryName} · {booking.package.minimumGuests} guest minimum · {money(booking.pricePerPersonMinor)} per person</p><p className="mt-3 text-xl font-bold text-[#061B31]">Booking total: {money(booking.totalAmountMinor)}</p></div></article>
      <div className="space-y-4"><article className="rounded-xl border border-[#D9E0D8] bg-white p-5"><h3 className="font-semibold text-[#10233A]">Participants</h3><dl className="mt-4 space-y-4"><Field label="Customer">{booking.customer.name}<span className="block text-xs text-[#6B7A89]">{booking.customer.email}</span></Field><Field label="Catering manager"><Link className="font-medium text-[#247A54] hover:underline" href="/dashboard/admin/managers">{booking.manager.name}</Link></Field></dl></article>
      <article className="rounded-xl border border-[#D9E0D8] bg-white p-5"><h3 className="font-semibold text-[#10233A]">Status history</h3>{booking.statusHistory.length ? <ol className="mt-4 space-y-4">{booking.statusHistory.map((entry, index) => <li className="relative border-l border-[#D9E0D8] pl-4" key={`${entry.at}-${index}`}><span aria-hidden="true" className="absolute top-1 -left-[5px] size-2 rounded-full bg-[#2B8A61]" /><p className="text-sm font-medium text-[#10233A]">{entry.from ? `${entry.from} → ` : ""}{entry.to}</p><p className="mt-1 text-xs text-[#6B7A89]">{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" }).format(new Date(entry.at))}</p>{entry.note && <p className="mt-1 text-xs leading-5 text-[#526174]">{entry.note}</p>}</li>)}</ol> : <p className="mt-3 text-sm text-[#6B7A89]">No history entries.</p>}</article></div>
    </section>

    {canAdminCancel(booking) && <section className="rounded-xl border border-[#E8B8B3] bg-white p-5 sm:p-6"><h3 className="font-semibold text-[#8D2B22]">Cancel this booking</h3><p className="mt-1 max-w-2xl text-sm leading-5 text-[#6B7A89]">Use this for a booking that needs administrative intervention. Paid and completed bookings cannot be cancelled here. The reason will be added to the booking history.</p><form className="mt-4 space-y-3" onSubmit={cancel}><label className="block text-sm font-medium text-[#10233A]" htmlFor="admin-cancel-reason">Cancellation reason</label><textarea className="min-h-24 w-full rounded-lg border border-[#D9E0D8] p-3 text-sm text-[#10233A] outline-none focus:border-[#2B8A61] focus:ring-2 focus:ring-[#2B8A61]/20" id="admin-cancel-reason" maxLength={500} minLength={5} onChange={(event) => setReason(event.target.value)} placeholder="Explain why this booking is being cancelled." required value={reason} /><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-[#6B7A89]">{reason.trim().length}/500 characters. Minimum 5.</p><button className="min-h-11 rounded-lg bg-[#9E3027] px-5 text-sm font-semibold text-white hover:bg-[#84251F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E3027] disabled:opacity-50" disabled={saving || reason.trim().length < 5} type="submit">{saving ? "Cancelling…" : "Cancel booking"}</button></div></form></section>}
  </div>
}
