"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ApiError } from "@/lib/api/http"
import { getPayments, type Payment } from "@/lib/api/bookings"

const bdt = (amountMinor: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amountMinor / 100)}`
const usd = (amountMinor: number) => `$${new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amountMinor / 100)}`

export function CustomerPayments() {
  const [rows, setRows] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  useEffect(() => { let active = true; setLoading(true); getPayments().then((value) => { if (active) setRows(value) }).catch((reason: unknown) => { if (active) setError(reason instanceof ApiError ? reason.message : "Payment history could not be loaded.") }).finally(() => { if (active) setLoading(false) }); return () => { active = false } }, [retry])
  return <div className="space-y-6"><header><p className="text-sm font-medium text-[#247A54]">Account activity</p><h2 className="mt-1 text-2xl font-semibold tracking-[-.03em] text-[#10233A]">Payment history</h2><p className="mt-2 text-sm text-[#6B7A89]">Payments are recorded after Stripe confirms them through its signed webhook.</p></header>
    {error ? <div className="rounded-xl border border-[#E8B8B3] bg-white p-5" role="alert"><p className="text-sm text-[#8D2B22]">{error}</p><button className="mt-3 text-sm font-semibold text-[#247A54] underline" onClick={() => { setError(""); setRetry((value) => value + 1) }} type="button">Try again</button></div> : loading ? <div className="h-36 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" /> : rows.length ? <div className="space-y-3">{rows.map((payment) => <article className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5" key={payment.id}><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold text-[#10233A]">Booking payment</h3><p className="mt-1 text-xs text-[#6B7A89]">{new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" }).format(new Date(payment.createdAt))}</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${payment.status === "Paid" ? "bg-[#DFF3E5] text-[#247A54]" : payment.status === "Failed" ? "bg-[#FCE9E7] text-[#9E3027]" : "bg-[#FFF4D6] text-[#805B00]"}`}>{payment.status}</span></div><div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-[#E8ECE7] pt-4"><div><p className="text-xs text-[#6B7A89]">Booking total in BDT</p><p className="mt-1 text-base font-bold text-[#061B31]">{bdt(payment.bookingAmountBdtMinor)}</p><p className="mt-1 text-xs text-[#6B7A89]">Stripe charge: {usd(payment.amountMinor)} · fixed rate {payment.exchangeRateBdtPerUsd} BDT/USD</p></div><Link className="text-sm font-semibold text-[#247A54] hover:underline" href={`/dashboard/customer/bookings/${payment.bookingId}`}>View booking</Link></div></article>)}</div> : <div className="rounded-xl border border-dashed border-[#BFCBBF] bg-white p-10 text-center"><h3 className="font-semibold text-[#10233A]">No payments yet</h3><p className="mt-2 text-sm text-[#6B7A89]">A full payment becomes available after a completed event.</p></div>}
  </div>
}
