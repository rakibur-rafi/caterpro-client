"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { ApiError } from "@/lib/api/http"
import { getPayments, type Payment, type PaymentStatus } from "@/lib/api/bookings"

const bdt = (amountMinor: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amountMinor / 100)}`
const dateLabel = (value: string) => new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" }).format(new Date(value))

const statusStyles: Record<PaymentStatus, string> = {
  Paid: "bg-[#DFF3E5] text-[#247A54]",
  Pending: "bg-[#FFF4D6] text-[#805B00]",
  Failed: "bg-[#FCE9E7] text-[#9E3027]",
  Refunded: "bg-[#E8EDF4] text-[#38516B]",
}

function StatusBadge({ status }: { status: PaymentStatus }) {
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}>{status}</span>
}

function Summary({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <article className="rounded-xl border border-[#D9E0D8] bg-white px-4 py-4 sm:px-5">
    <p className="text-sm text-[#6B7A89]">{label}</p>
    <p className="mt-2 text-2xl font-semibold tracking-[-.03em] text-[#061B31]">{value}</p>
    <p className="mt-1 text-xs text-[#6B7A89]">{detail}</p>
  </article>
}

export function ManagerPayments() {
  const [rows, setRows] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<"All" | PaymentStatus>("All")

  useEffect(() => {
    let active = true
    setLoading(true)
    setError("")
    getPayments()
      .then((payments) => { if (active) setRows(payments) })
      .catch((reason: unknown) => { if (active) setError(reason instanceof ApiError ? reason.message : "Payment activity could not be loaded.") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [retry])

  const visibleRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return rows.filter((payment) => {
      const matchesStatus = status === "All" || payment.status === status
      const matchesQuery = !normalizedQuery || payment.bookingId.toLowerCase().includes(normalizedQuery)
      return matchesStatus && matchesQuery
    })
  }, [rows, query, status])

  const paidTotal = rows.filter((payment) => payment.status === "Paid").reduce((total, payment) => total + payment.bookingAmountBdtMinor, 0)
  const paidCount = rows.filter((payment) => payment.status === "Paid").length
  const pendingCount = rows.filter((payment) => payment.status === "Pending").length

  return <div className="space-y-6 sm:space-y-7">
    <header className="max-w-3xl">
      <p className="text-sm font-medium text-[#247A54]">Manager workspace</p>
      <h2 className="mt-1 text-2xl font-semibold tracking-[-.03em] text-[#10233A] sm:text-3xl">Payments</h2>
      <p className="mt-2 text-sm leading-6 text-[#6B7A89]">Review payment activity for your completed events. Payments are confirmed by Stripe before they appear as paid.</p>
    </header>

    {error ? <section className="rounded-xl border border-[#E8B8B3] bg-white p-5" role="alert">
      <h3 className="font-semibold text-[#10233A]">Payments could not be loaded</h3>
      <p className="mt-1 text-sm text-[#8D2B22]">{error}</p>
      <button className="mt-4 min-h-10 rounded-full border border-[#D9E0D8] px-4 text-sm font-semibold text-[#247A54] hover:bg-[#F0F3EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61]" onClick={() => setRetry((value) => value + 1)} type="button">Try again</button>
    </section> : <>
      <section aria-label="Recent payment summary" className="grid gap-3 sm:grid-cols-3">
        {loading ? ["Paid booking value", "Paid transactions", "Awaiting confirmation"].map((label) => <div aria-hidden="true" className="h-[116px] animate-pulse rounded-xl border border-[#D9E0D8] bg-white" key={label} />) : <>
          <Summary detail="Across the recent transactions shown below" label="Paid booking value" value={bdt(paidTotal)} />
          <Summary detail="Confirmed by Stripe" label="Paid transactions" value={String(paidCount)} />
          <Summary detail="Waiting for payment confirmation" label="Pending" value={String(pendingCount)} />
        </>}
      </section>

      <section aria-labelledby="payment-activity-heading" className="overflow-hidden rounded-xl border border-[#D9E0D8] bg-white">
        <div className="border-b border-[#E8ECE7] p-4 sm:flex sm:items-end sm:justify-between sm:gap-5 sm:p-5">
          <div>
            <h3 className="text-base font-semibold text-[#10233A]" id="payment-activity-heading">Recent activity</h3>
            <p className="mt-1 text-sm text-[#6B7A89]">Showing up to 100 of your latest transactions.</p>
          </div>
          <div className="mt-4 grid gap-3 sm:mt-0 sm:w-auto sm:grid-cols-[minmax(12rem,1fr)_10rem]">
            <label className="sr-only" htmlFor="payment-search">Search by booking ID</label>
            <input className="min-h-11 w-full rounded-lg border border-[#D9E0D8] bg-white px-3 text-sm text-[#10233A] outline-none placeholder:text-[#87939D] focus:border-[#2B8A61] focus:ring-2 focus:ring-[#2B8A61]/20" id="payment-search" onChange={(event) => setQuery(event.target.value)} placeholder="Search booking ID" value={query} />
            <label className="sr-only" htmlFor="payment-status">Filter by status</label>
            <select className="min-h-11 rounded-lg border border-[#D9E0D8] bg-white px-3 text-sm text-[#10233A] outline-none focus:border-[#2B8A61] focus:ring-2 focus:ring-[#2B8A61]/20" id="payment-status" onChange={(event) => setStatus(event.target.value as "All" | PaymentStatus)} value={status}>
              <option value="All">All statuses</option><option value="Paid">Paid</option><option value="Pending">Pending</option><option value="Failed">Failed</option><option value="Refunded">Refunded</option>
            </select>
          </div>
        </div>

        {loading ? <div aria-label="Loading payments" className="space-y-3 p-4 sm:p-5" role="status">{[0, 1, 2].map((item) => <div className="h-24 animate-pulse rounded-lg bg-[#F0F3EE]" key={item} />)}<span className="sr-only">Loading payment activity</span></div> : rows.length === 0 ? <div className="px-5 py-12 text-center">
          <div aria-hidden="true" className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#EEF4EE] text-[#247A54]"><svg className="size-6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" viewBox="0 0 24 24"><rect height="14" rx="2" width="18" x="3" y="5" /><path d="M3 10h18M7 15h3" /></svg></div>
          <h4 className="mt-4 font-semibold text-[#10233A]">No payment activity yet</h4>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#6B7A89]">Payments for your events will show here after a customer checks out. Stripe confirmation controls the final payment status.</p>
        </div> : visibleRows.length === 0 ? <div className="px-5 py-12 text-center">
          <h4 className="font-semibold text-[#10233A]">No matching payments</h4>
          <p className="mt-2 text-sm text-[#6B7A89]">Try another booking ID or status.</p>
        </div> : <>
          <div className="divide-y divide-[#E8ECE7] md:hidden">
            {visibleRows.map((payment) => <article className="p-4" key={payment.id}>
              <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs text-[#6B7A89]">{dateLabel(payment.createdAt)}</p><p className="mt-1 truncate font-semibold text-[#10233A]">Booking {payment.bookingId.slice(-8).toUpperCase()}</p></div><StatusBadge status={payment.status} /></div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div><p className="text-xs text-[#6B7A89]">Amount</p><p className="mt-1 text-sm font-semibold text-[#10233A]">{bdt(payment.bookingAmountBdtMinor)}</p></div>
              </div>
              <div className="mt-4 flex justify-end border-t border-[#E8ECE7] pt-3"><Link className="rounded-sm text-sm font-semibold text-[#247A54] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61]" href={`/dashboard/manager/bookings/${payment.bookingId}`}>View booking</Link></div>
            </article>)}
          </div>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-[#F8F9F5] text-xs font-semibold text-[#6B7A89]"><tr><th className="px-5 py-3">Booking</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Amount</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"><span className="sr-only">Actions</span></th></tr></thead>
              <tbody className="divide-y divide-[#E8ECE7]">
                {visibleRows.map((payment) => <tr className="text-sm" key={payment.id}>
                  <td className="px-5 py-4"><Link className="font-semibold text-[#10233A] underline-offset-4 hover:text-[#247A54] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61]" href={`/dashboard/manager/bookings/${payment.bookingId}`}>#{payment.bookingId.slice(-8).toUpperCase()}</Link></td>
                  <td className="px-5 py-4 text-[#6B7A89]">{dateLabel(payment.createdAt)}</td>
                  <td className="px-5 py-4 font-semibold text-[#10233A]">{bdt(payment.bookingAmountBdtMinor)}</td>
                  <td className="px-5 py-4"><StatusBadge status={payment.status} /></td>
                  <td className="px-5 py-4 text-right"><Link className="text-sm font-semibold text-[#247A54] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61]" href={`/dashboard/manager/bookings/${payment.bookingId}`}>View booking</Link></td>
                </tr>)}
              </tbody>
            </table>
          </div>
        </>}
      </section>
    </>}
  </div>
}
