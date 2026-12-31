"use client"

import Link from "next/link"
import { useEffect, useState, type FormEvent } from "react"

import { Dialog, DialogContent } from "@workspace/ui/components/dialog"
import { ApiError } from "@/lib/api/http"
import { getManagerPayments, type ManagerPaymentTransaction, type PaymentStatus } from "@/lib/api/bookings"

const money = (amountMinor: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amountMinor / 100)}`
const dateLabel = (value: string) => new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" }).format(new Date(value))
const statusStyles: Record<PaymentStatus, string> = { Paid: "bg-[#DFF3E5] text-[#247A54]", Pending: "bg-[#FFF4D6] text-[#805B00]", Failed: "bg-[#FCE9E7] text-[#9E3027]", Refunded: "bg-[#E8EDF4] text-[#38516B]" }
type Overview = Awaited<ReturnType<typeof getManagerPayments>>

export function ManagerPayments() {
  const [rows, setRows] = useState<ManagerPaymentTransaction[]>([])
  const [summary, setSummary] = useState<Overview["summary"] | null>(null)
  const [awaiting, setAwaiting] = useState<Overview["completedAwaitingPayment"]>([])
  const [awaitingCount, setAwaitingCount] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState("")
  const [appliedSearch, setAppliedSearch] = useState("")
  const [status, setStatus] = useState<"all" | PaymentStatus>("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  const [selected, setSelected] = useState<ManagerPaymentTransaction | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError("")
    getManagerPayments({ page, limit: 10, status, search: appliedSearch }).then((result) => {
      if (!active) return
      setRows(result.transactions)
      setSummary(result.summary)
      setAwaiting(result.completedAwaitingPayment)
      setAwaitingCount(result.completedAwaitingPaymentCount)
      setTotalPages(result.meta.totalPages || 1)
    }).catch((reason: unknown) => { if (active) setError(reason instanceof ApiError ? reason.message : "Payment activity could not be loaded.") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [page, status, appliedSearch, retry])

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPage(1)
    setAppliedSearch(search.trim())
  }

  return <div className="space-y-6">
    <header><p className="text-sm font-medium text-[#247A54]">Manager workspace</p><h1 className="mt-1 text-3xl font-semibold tracking-[-0.035em] text-[#10233A]">Payments &amp; revenue</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[#6B7A89]">Review Stripe transactions and completed events that are still awaiting customer payment.</p></header>
    {error ? <section className="rounded-xl border border-[#E8B8B3] bg-white p-5" role="alert"><h2 className="font-semibold text-[#10233A]">Payment activity could not load</h2><p className="mt-1 text-sm text-[#6B7A89]">{error}</p><button className="mt-4 min-h-10 rounded-full border border-[#D9E0D8] px-4 text-sm font-semibold text-[#247A54]" onClick={() => setRetry((value) => value + 1)} type="button">Try again</button></section> : <>
      <section aria-label="Payment summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{loading || !summary ? ["Revenue received", "Successful transactions", "Pending transactions", "Completed awaiting payment"].map((label) => <div aria-label={`Loading ${label}`} className="h-28 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" key={label} />) : <>
        <article className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5"><p className="text-sm text-[#6B7A89]">Total revenue received</p><p className="mt-3 text-2xl font-semibold text-[#061B31]">{money(summary.totalRevenueReceivedMinor)}</p></article>
        <article className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5"><p className="text-sm text-[#6B7A89]">Successful transactions</p><p className="mt-3 text-2xl font-semibold text-[#061B31]">{summary.successfulTransactions.toLocaleString("en-BD")}</p></article>
        <article className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5"><p className="text-sm text-[#6B7A89]">Pending transactions</p><p className="mt-3 text-2xl font-semibold text-[#061B31]">{summary.pendingTransactions.toLocaleString("en-BD")}</p></article>
        <article className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5"><p className="text-sm text-[#6B7A89]">Completed awaiting payment</p><p className="mt-3 text-2xl font-semibold text-[#061B31]">{awaitingCount.toLocaleString("en-BD")}</p></article>
      </>}</section>

      <section className="rounded-xl border border-[#D9E0D8] bg-white p-4 sm:p-5" aria-labelledby="awaiting-payment-heading"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold text-[#10233A]" id="awaiting-payment-heading">Completed events awaiting payment</h2><p className="mt-1 text-sm text-[#6B7A89]">Customers can pay the fixed booking total after event completion.</p></div><span className="rounded-full bg-[#FFF4D6] px-3 py-1 text-xs font-semibold text-[#805B00]">{awaitingCount} unpaid</span></div>{loading ? <div className="mt-4 h-20 animate-pulse rounded-lg bg-[#F8F9F5]" /> : awaiting.length ? <div className="mt-4 grid gap-3 md:grid-cols-2">{awaiting.map((booking) => <article className="flex flex-col justify-between gap-3 rounded-lg border border-[#E8ECE7] p-4 sm:flex-row sm:items-center" key={booking.id}><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#10233A]">{booking.customer.name} · {booking.package.name}</p><p className="mt-1 text-xs text-[#6B7A89]">{dateLabel(booking.event.date)} · {booking.event.guestCount} guests</p></div><div className="flex items-center justify-between gap-4 sm:justify-end"><p className="text-sm font-semibold text-[#10233A]">{money(booking.totalAmountMinor)}</p><Link className="text-sm font-semibold text-[#247A54] hover:underline" href={`/dashboard/manager/bookings/${booking.id}`}>Booking</Link></div></article>)}</div> : <p className="mt-4 rounded-lg bg-[#F8F9F5] p-4 text-sm text-[#6B7A89]">No completed events are awaiting payment.</p>}</section>

      <section className="overflow-hidden rounded-xl border border-[#D9E0D8] bg-white" aria-labelledby="manager-transactions-heading"><div className="border-b border-[#E8ECE7] p-4 sm:p-5"><h2 className="font-semibold text-[#10233A]" id="manager-transactions-heading">Transactions</h2><form className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_auto_auto]" onSubmit={applySearch}><label className="sr-only" htmlFor="manager-payment-search">Search customer, package, or booking ID</label><input className="min-h-11 rounded-lg border border-[#D9E0D8] px-3 text-sm outline-none focus:border-[#2B8A61] focus:ring-2 focus:ring-[#2B8A61]/20" id="manager-payment-search" maxLength={100} onChange={(event) => setSearch(event.target.value)} placeholder="Customer, package, or booking ID" value={search} /><label className="sr-only" htmlFor="manager-payment-status">Filter transaction status</label><select className="min-h-11 rounded-lg border border-[#D9E0D8] bg-white px-3 text-sm outline-none focus:border-[#2B8A61] focus:ring-2 focus:ring-[#2B8A61]/20" id="manager-payment-status" onChange={(event) => { setStatus(event.target.value as "all" | PaymentStatus); setPage(1) }} value={status}><option value="all">All statuses</option><option value="Paid">Paid</option><option value="Pending">Pending</option><option value="Failed">Failed</option><option value="Refunded">Refunded</option></select><button className="min-h-11 rounded-lg bg-[#2B8A61] px-5 text-sm font-semibold text-white" type="submit">Search</button><button className="min-h-11 rounded-lg border border-[#D9E0D8] px-4 text-sm font-semibold text-[#526174]" onClick={() => { setSearch(""); setAppliedSearch(""); setStatus("all"); setPage(1) }} type="button">Clear</button></form></div>
        {loading ? <div className="space-y-3 p-4" role="status" aria-label="Loading transactions">{[0, 1, 2].map((item) => <div className="h-20 animate-pulse rounded-lg bg-[#F8F9F5]" key={item} />)}</div> : rows.length ? <><div className="divide-y divide-[#E8ECE7] md:hidden">{rows.map((payment) => <article className="space-y-3 p-4" key={payment.id}><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#10233A]">{payment.customer.name}</p><p className="mt-1 truncate text-xs text-[#6B7A89]">{payment.packageName} · {dateLabel(payment.createdAt)}</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[payment.status]}`}>{payment.status}</span></div><div className="flex items-center justify-between border-t border-[#E8ECE7] pt-3"><p className="text-sm font-semibold text-[#10233A]">{money(payment.amountMinor)} · {payment.paymentMethod}</p><button className="text-sm font-semibold text-[#247A54] underline" onClick={() => setSelected(payment)} type="button">Details</button></div></article>)}</div><div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[760px] text-left"><thead className="bg-[#F8F9F5] text-xs font-semibold text-[#6B7A89]"><tr><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Booking</th><th className="px-4 py-3">Payment method</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3" /></tr></thead><tbody className="divide-y divide-[#E8ECE7]">{rows.map((payment) => <tr className="text-sm" key={payment.id}><td className="px-4 py-3"><p className="font-semibold text-[#10233A]">{payment.customer.name}</p><p className="text-xs text-[#6B7A89]">{payment.customer.email}</p></td><td className="px-4 py-3"><p className="font-medium text-[#10233A]">{payment.packageName}</p><p className="text-xs text-[#6B7A89]">#{payment.bookingId.slice(-8).toUpperCase()}</p></td><td className="px-4 py-3 text-[#526174]">{payment.paymentMethod}</td><td className="px-4 py-3 font-semibold text-[#10233A]">{money(payment.amountMinor)}</td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[payment.status]}`}>{payment.status}</span></td><td className="px-4 py-3 text-right"><button className="text-sm font-semibold text-[#247A54] hover:underline" onClick={() => setSelected(payment)} type="button">Details</button></td></tr>)}</tbody></table></div><nav aria-label="Transaction pages" className="flex items-center justify-between border-t border-[#E8ECE7] px-4 py-3"><p className="text-xs text-[#6B7A89]">Page {page} of {Math.max(1, totalPages)}</p><div className="flex gap-2"><button className="min-h-10 rounded-lg border border-[#D9E0D8] px-3 text-sm disabled:opacity-50" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} type="button">Previous</button><button className="min-h-10 rounded-lg border border-[#D9E0D8] px-3 text-sm disabled:opacity-50" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)} type="button">Next</button></div></nav></> : <p className="p-8 text-center text-sm text-[#6B7A89]">No transactions match these filters.</p>}
      </section>
    </>}
    <Dialog.Root onOpenChange={(open) => { if (!open) setSelected(null) }} open={selected !== null}><DialogContent><div className="flex items-start justify-between gap-3"><div><Dialog.Title className="text-lg font-semibold text-[#10233A]">Transaction details</Dialog.Title><Dialog.Description className="mt-1 text-sm text-[#6B7A89]">Payment details for booking #{selected?.bookingId.slice(-8).toUpperCase() ?? ""}.</Dialog.Description></div><Dialog.Close aria-label="Close transaction details" className="flex size-10 items-center justify-center rounded-lg text-xl text-[#6B7A89] hover:bg-[#F0F3EE]">×</Dialog.Close></div>{selected && <><dl className="mt-5 grid gap-4 sm:grid-cols-2"><div><dt className="text-xs text-[#6B7A89]">Customer</dt><dd className="mt-1 text-sm font-semibold text-[#10233A]">{selected.customer.name}</dd><dd className="text-xs text-[#6B7A89]">{selected.customer.email || "Email unavailable"}</dd></div><div><dt className="text-xs text-[#6B7A89]">Catering package</dt><dd className="mt-1 text-sm font-medium text-[#10233A]">{selected.packageName}</dd></div><div><dt className="text-xs text-[#6B7A89]">Payment method</dt><dd className="mt-1 text-sm font-medium text-[#10233A]">{selected.paymentMethod}</dd></div><div><dt className="text-xs text-[#6B7A89]">Transaction status</dt><dd className="mt-1 text-sm font-medium text-[#10233A]">{selected.status}</dd></div><div><dt className="text-xs text-[#6B7A89]">Amount</dt><dd className="mt-1 text-sm font-semibold text-[#10233A]">{money(selected.amountMinor)}</dd></div><div><dt className="text-xs text-[#6B7A89]">Created</dt><dd className="mt-1 text-sm font-medium text-[#10233A]">{dateLabel(selected.createdAt)}</dd></div>{selected.paidAt && <div><dt className="text-xs text-[#6B7A89]">Paid at</dt><dd className="mt-1 text-sm font-medium text-[#10233A]">{dateLabel(selected.paidAt)}</dd></div>}</dl><Link className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-[#2B8A61] px-4 text-sm font-semibold text-white" href={`/dashboard/manager/bookings/${selected.bookingId}`}>View booking</Link></>}</DialogContent></Dialog.Root>
  </div>
}
