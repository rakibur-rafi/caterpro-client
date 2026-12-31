"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { getBooking, type Booking } from "@/lib/api/bookings"
import { refreshBookingPayment } from "@/lib/actions/bookings"

export function PaymentSuccess({ id }: { id: string }) {
  const [booking, setBooking] = useState<Booking | null>(null)
  const [checks, setChecks] = useState(0)

  useEffect(() => {
    let active = true
    let timer: ReturnType<typeof setTimeout>
    const refresh = async (attempt: number) => {
      try {
        if (attempt === 0) await refreshBookingPayment(id)
        const result = await getBooking(id)
        if (!active) return
        setBooking(result)
        if (result.paymentStatus !== "Paid" && attempt < 20) {
          setChecks(attempt + 1)
          timer = setTimeout(() => void refresh(attempt + 1), 2000)
        }
      } catch {
        if (active && attempt < 20) {
          setChecks(attempt + 1)
          timer = setTimeout(() => void refresh(attempt + 1), 2000)
        }
      }
    }
    void refresh(0)
    return () => { active = false; clearTimeout(timer) }
  }, [id])

  const paid = booking?.paymentStatus === "Paid"
  const settled = checks >= 20 && !paid
  return <section className="mx-auto max-w-xl rounded-2xl border border-[#D9E0D8] bg-white p-6 sm:p-9">
    <div className={`mb-5 grid size-12 place-items-center rounded-full text-xl font-bold ${paid ? "bg-[#DFF3E5] text-[#247A54]" : "bg-[#FFF4D6] text-[#805B00]"}`} aria-hidden="true">{paid ? "✓" : "…"}</div>
    <h1 className="text-2xl font-semibold tracking-[-.03em] text-[#10233A]">{paid ? "Payment complete" : "Payment confirmation"}</h1>
    <p className="mt-3 text-sm leading-6 text-[#526174]">{paid ? "Your payment is confirmed and this booking is paid in full." : settled ? "Stripe confirmed your checkout. CaterPro has not received the payment update yet. Refresh this page shortly or check your booking status." : "Stripe returned a successful checkout. We’re checking the payment status with CaterPro; this page will update when confirmation arrives."}</p>
    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
      <Link className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#2B8A61] px-5 text-sm font-semibold text-white hover:bg-[#247A54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61]" href={`/dashboard/customer/bookings/${id}`}>View booking</Link>
      {!paid && <button className="min-h-11 rounded-full border border-[#D9E0D8] px-5 text-sm font-semibold text-[#10233A] hover:bg-[#F3F6F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61]" onClick={() => window.location.reload()} type="button">Refresh status</button>}
    </div>
  </section>
}
