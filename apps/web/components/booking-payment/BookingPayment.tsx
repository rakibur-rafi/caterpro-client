"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { ApiError } from "@/lib/api/http"
import { getBooking, type Booking } from "@/lib/api/bookings"
import { createBookingCheckout } from "@/lib/actions/bookings"

const bdt = (amountMinor: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amountMinor / 100)}`
const usd = (amountMinor: number) => `$${new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amountMinor / 100)}`

export function BookingPayment({ id }: { id: string }) {
  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [checkout, setCheckout] = useState<{ checkoutAmountMinor: number; exchangeRateBdtPerUsd: number } | null>(null)
  useEffect(() => { let active = true; getBooking(id).then((value) => { if (active) setBooking(value) }).catch((reason: unknown) => { if (active) setError(reason instanceof ApiError ? reason.message : "Booking details could not be loaded.") }).finally(() => { if (active) setLoading(false) }); return () => { active = false } }, [id])
  async function pay() {
    setBusy(true); setError("")
    const toastId = toast.loading("Preparing secure checkout…")
    try {
      const result = await createBookingCheckout(id)
      setCheckout({ checkoutAmountMinor: result.checkoutAmountMinor, exchangeRateBdtPerUsd: result.exchangeRateBdtPerUsd })
      toast.success("Opening secure checkout…", { id: toastId })
      window.location.assign(result.checkoutUrl)
    } catch (reason) {
      const message = reason instanceof ApiError ? reason.message : "Checkout could not be started. Try again."
      setError(message); toast.error(message, { id: toastId }); setBusy(false)
    }
  }
  if (loading) return <div className="h-80 animate-pulse rounded-xl bg-white" />
  if (error && !booking) return <div className="rounded-xl border border-[#E8B8B3] bg-white p-5 text-sm text-[#8D2B22]" role="alert">{error}</div>
  if (!booking) return null
  if (booking.status !== "Completed") return <section className="rounded-xl border border-[#D9E0D8] bg-white p-6"><h2 className="font-semibold text-[#10233A]">Payment is not available yet</h2><p className="mt-2 text-sm text-[#6B7A89]">The manager must mark this event Completed before payment can begin.</p><Link className="mt-4 inline-flex min-h-10 items-center text-sm font-semibold text-[#247A54] hover:underline" href={`/dashboard/customer/bookings/${id}`}>Back to booking details</Link></section>
  if (booking.paymentStatus === "Paid") return <section className="rounded-xl border border-[#B8D9C2] bg-white p-6"><h2 className="font-semibold text-[#247A54]">Payment complete</h2><p className="mt-2 text-sm text-[#526174]">This booking has been paid in full.</p><Link className="mt-4 inline-flex min-h-10 items-center text-sm font-semibold text-[#247A54] hover:underline" href={`/dashboard/customer/bookings/${id}`}>Back to booking details</Link></section>
  return <div className="mx-auto max-w-2xl space-y-5"><header><Link className="text-sm font-semibold text-[#247A54] hover:underline" href={`/dashboard/customer/bookings/${id}`}>← Booking details</Link><p className="mt-4 text-sm font-medium text-[#247A54]">Completed event</p><h2 className="mt-1 text-2xl font-semibold tracking-[-.03em] text-[#10233A]">Pay for {booking.package.name}</h2></header>
    <section className="rounded-xl border border-[#D9E0D8] bg-white p-5 sm:p-7"><p className="text-sm text-[#6B7A89]">Full payment is due for the completed event.</p><dl className="mt-5 space-y-3"><div className="flex justify-between gap-3 text-sm"><dt className="text-[#6B7A89]">Event date</dt><dd className="font-medium text-[#10233A]">{new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: booking.event.timeZone }).format(new Date(booking.event.date))}</dd></div><div className="flex justify-between gap-3 text-sm"><dt className="text-[#6B7A89]">Guests</dt><dd className="font-medium text-[#10233A]">{booking.event.guestCount}</dd></div><div className="flex justify-between gap-3 border-t border-[#E8ECE7] pt-4"><dt className="font-semibold text-[#10233A]">Booking total</dt><dd className="text-xl font-bold text-[#061B31]">{bdt(booking.totalAmountMinor)}</dd></div></dl>
      <div className="mt-5 rounded-lg bg-[#F3F6F2] p-4"><p className="text-sm font-semibold text-[#10233A]">Stripe sandbox checkout</p><p className="mt-1 text-xs leading-5 text-[#6B7A89]">The fixed conversion is 1 USD = BDT 124.78. Stripe Checkout will charge and display USD; CaterPro keeps the booking and payment history in BDT.</p>{checkout && <p className="mt-2 text-sm font-semibold text-[#10233A]">Checkout amount: {usd(checkout.checkoutAmountMinor)} at BDT {checkout.exchangeRateBdtPerUsd}/USD</p>}</div>
      {error && <p className="mt-4 rounded-lg border border-[#E8B8B3] bg-[#FFF7F5] p-3 text-sm text-[#8D2B22]" role="alert">{error}</p>}
      <button className="mt-5 min-h-12 w-full rounded-full bg-[#2B8A61] px-6 text-sm font-semibold text-white hover:bg-[#247A54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61] disabled:opacity-60" disabled={busy} onClick={pay} type="button">{busy ? "Opening checkout…" : `Continue to pay ${bdt(booking.totalAmountMinor)}`}</button>
    </section>
  </div>
}
