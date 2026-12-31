"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { toast } from "sonner"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { getAdminManager, getAdminManagers, type AdminManager, type AdminManagerDetails } from "@/lib/api/admin-managers"
import { updateManagerStatus } from "@/lib/actions/admin-managers"

const PAGE_SIZE = 12
const money = (amountMinor: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amountMinor / 100)}`
const dateLabel = (value?: string) => value ? new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(value)) : "Not available"

export function AdminManagers() {
  const [rows, setRows] = useState<AdminManager[]>([])
  const [query, setQuery] = useState("")
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<"all" | "active" | "inactive" | "suspended">("all")
  const [page, setPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [details, setDetails] = useState<AdminManagerDetails | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState(false)
  const [saving, setSaving] = useState(false)
  const requestId = useRef(0)

  useEffect(() => {
    let active = true
    setLoading(true); setLoadError(false)
    getAdminManagers({ search, status, page, limit: PAGE_SIZE }).then((result) => {
      if (!active) return
      setRows(result.data); setTotalItems(result.meta?.totalItems ?? result.data.length); setTotalPages(result.meta?.totalPages ?? 1)
    }).catch((error: unknown) => { if (active) { setLoadError(true); toast.error(error instanceof Error ? error.message : "Managers could not be loaded.") } }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [search, status, page, refresh])

  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setPage(1); setSearch(query.trim()) }
  function openDetails(manager: AdminManager) {
    const id = ++requestId.current
    setSelectedId(manager.id); setDetails(null); setDetailsError(false); setDetailsLoading(true)
    void getAdminManager(manager.id).then((value) => { if (requestId.current === id) setDetails(value) }).catch((error: unknown) => { if (requestId.current === id) { setDetailsError(true); toast.error(error instanceof Error ? error.message : "Manager details could not be loaded.") } }).finally(() => { if (requestId.current === id) setDetailsLoading(false) })
  }
  function closeDetails() { requestId.current += 1; setSelectedId(null); setDetails(null); setDetailsError(false) }
  async function changeStatus() {
    if (!details) return
    const nextStatus = details.manager.status === "active" ? "inactive" : "active"
    setSaving(true); const toastId = toast.loading(nextStatus === "active" ? "Activating manager…" : "Deactivating manager…")
    try {
      const manager = await updateManagerStatus(details.manager.id, nextStatus)
      setDetails((current) => current ? { ...current, manager } : current)
      setRows((current) => current.map((row) => row.id === manager.id ? { ...row, status: manager.status } : row))
      setRefresh((value) => value + 1)
      toast.success(nextStatus === "active" ? "Manager activated." : "Manager deactivated.", { id: toastId })
    } catch (error) { toast.error(error instanceof Error ? error.message : "Manager status could not be changed.", { id: toastId }) }
    finally { setSaving(false) }
  }

  return <div className="space-y-6">
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-medium text-[#247A54]">Account management</p><h2 className="mt-1 text-2xl font-semibold tracking-[-.03em] text-[#10233A] sm:text-3xl">Catering managers</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#6B7A89]">Review manager accounts, their package and booking activity, and account access.</p></div><Link className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#2B8A61] px-4 text-sm font-semibold text-white hover:bg-[#247A54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61]" href="/dashboard/admin/customers">Authorize a manager</Link></header>
    <section className="rounded-xl border border-[#D9E0D8] bg-white p-3 sm:p-4"><form className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_12rem_auto_auto]" onSubmit={submit}><label className="sr-only" htmlFor="manager-search">Search managers by name or email</label><Input id="manager-search" onChange={(event) => setQuery(event.target.value)} placeholder="Search name or email" value={query} /><label className="sr-only" htmlFor="manager-status">Filter by account status</label><Select onValueChange={(value) => { if (value === "all" || value === "active" || value === "inactive" || value === "suspended") { setStatus(value); setPage(1) } }} value={status}><SelectTrigger id="manager-status" className="min-h-11"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem><SelectItem value="suspended">Suspended</SelectItem></SelectContent></Select><Button className="min-h-11 rounded-lg bg-[#2B8A61] px-5 text-white hover:bg-[#247A54]" type="submit">Search</Button>{search && <Button className="min-h-11 rounded-lg" onClick={() => { setQuery(""); setSearch(""); setPage(1) }} type="button" variant="outline">Clear</Button>}</form></section>
    <section aria-live="polite" className="space-y-3"><div className="flex min-h-7 items-center justify-between gap-3"><p className="text-sm text-[#6B7A89]">{loading ? "Loading managers…" : `${totalItems} ${totalItems === 1 ? "manager" : "managers"}`}</p>{!loading && <p className="text-xs text-[#6B7A89]">Page {page} of {totalPages}</p>}</div>
      {loading ? <div aria-label="Loading managers" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" role="status">{[0,1,2,3,4,5].map((item) => <div className="h-32 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" key={item} />)}</div> : loadError ? <div className="rounded-xl border border-[#D9E0D8] bg-white p-8 text-center"><h3 className="font-semibold text-[#10233A]">Managers could not load</h3><Button className="mt-4" onClick={() => setRefresh((value) => value + 1)} variant="outline">Try again</Button></div> : rows.length ? <><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{rows.map((manager) => <article className="rounded-xl border border-[#D9E0D8] bg-white p-4" key={manager.id}><div className="flex min-w-0 items-center gap-3">{manager.image ? <Image alt="" aria-hidden className="size-11 shrink-0 rounded-full object-cover" height={44} src={manager.image} unoptimized width={44} /> : <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#DFF3E5] text-sm font-semibold text-[#247A54]">{manager.name.split(/\s+/).slice(0,2).map((part) => part[0]).join("").toUpperCase()}</span>}<div className="min-w-0"><h3 className="truncate text-sm font-semibold text-[#10233A]">{manager.name}</h3><p className="truncate text-xs text-[#6B7A89]">{manager.email}</p></div></div><div className="mt-4 grid grid-cols-2 gap-2 border-y border-[#E8ECE7] py-3"><div><p className="text-[11px] text-[#6B7A89]">Packages</p><p className="mt-1 text-sm font-semibold text-[#10233A]">{manager.packageCount}</p></div><div><p className="text-[11px] text-[#6B7A89]">Bookings</p><p className="mt-1 text-sm font-semibold text-[#10233A]">{manager.bookingCount}</p></div></div><div className="mt-3 flex items-center justify-between gap-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${manager.status === "active" ? "bg-[#DFF3E5] text-[#247A54]" : manager.status === "suspended" ? "bg-[#FCE9E7] text-[#9E3027]" : "bg-[#F0F3EE] text-[#6B7A89]"}`}>{manager.status}</span><Button className="min-h-10 rounded-lg" onClick={() => openDetails(manager)} variant="outline">View details</Button></div></article>)}</div>
      {totalPages > 1 && <div className="flex flex-col items-center justify-between gap-3 border-t border-[#D9E0D8] pt-4 sm:flex-row"><p className="text-xs text-[#6B7A89]">Showing {Math.min((page - 1) * PAGE_SIZE + 1, totalItems)}–{Math.min(page * PAGE_SIZE, totalItems)} of {totalItems}</p><div className="flex w-full gap-2 sm:w-auto"><Button className="min-h-11 flex-1 rounded-lg sm:flex-none" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} variant="outline">Previous</Button><Button className="min-h-11 flex-1 rounded-lg sm:flex-none" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)} variant="outline">Next</Button></div></div>}</> : <div className="rounded-xl border border-dashed border-[#AAB8AE] bg-white px-5 py-12 text-center"><h3 className="font-semibold text-[#10233A]">No managers found</h3><p className="mt-2 text-sm text-[#6B7A89]">{search ? "Try another name or email." : "Authorized catering managers will appear here."}</p></div>}
    </section>

    <Dialog.Root open={selectedId !== null} onOpenChange={(open) => { if (!open) closeDetails() }}><DialogContent aria-describedby="manager-detail-description" aria-labelledby="manager-detail-title" className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"><div className="flex items-start justify-between gap-4"><div><Dialog.Title className="text-xl font-semibold text-[#10233A]" id="manager-detail-title">Manager details</Dialog.Title><Dialog.Description className="mt-1 text-sm text-[#6B7A89]" id="manager-detail-description">Account status and associated marketplace activity.</Dialog.Description></div><Dialog.Close aria-label="Close manager details" className="flex size-10 shrink-0 items-center justify-center rounded-lg text-xl text-[#6B7A89] hover:bg-[#F0F3EE] focus-visible:outline-2 focus-visible:outline-[#2B8A61]">×</Dialog.Close></div>
      {detailsLoading ? <div aria-label="Loading manager details" className="mt-5 h-48 animate-pulse rounded-lg bg-[#F0F3EE]" role="status" /> : detailsError ? <p className="py-8 text-center text-sm text-[#6B7A89]">Manager details could not load.</p> : details && <><div className="mt-5 flex flex-col gap-4 border-b border-[#D9E0D8] pb-5 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><h3 className="truncate text-lg font-semibold text-[#10233A]">{details.manager.name}</h3><p className="truncate text-sm text-[#6B7A89]">{details.manager.email}</p><p className="mt-1 text-xs text-[#6B7A89]">Joined {dateLabel(details.manager.createdAt)} · {details.manager.emailVerified ? "Email verified" : "Email not verified"}</p></div><Button className="min-h-10 rounded-lg" disabled={saving} onClick={changeStatus} variant={details.manager.status === "active" ? "destructive" : "default"}>{saving ? "Saving…" : details.manager.status === "active" ? "Deactivate account" : "Activate account"}</Button></div>
      <div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-lg bg-[#F8F9F5] p-3"><p className="text-xs text-[#6B7A89]">Packages</p><p className="mt-1 text-lg font-semibold text-[#10233A]">{details.packageCount}</p></div><div className="rounded-lg bg-[#F8F9F5] p-3"><p className="text-xs text-[#6B7A89]">Bookings</p><p className="mt-1 text-lg font-semibold text-[#10233A]">{details.bookingCount}</p></div></div>
      <section className="mt-5"><div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold text-[#10233A]">Recent packages</h3><Link className="text-xs font-semibold text-[#247A54] hover:underline" href={`/dashboard/admin/packages?managerId=${encodeURIComponent(details.manager.id)}`} onClick={closeDetails}>View all</Link></div>{details.packages.length ? <ul className="mt-2 divide-y divide-[#E8ECE7]">{details.packages.map((pkg) => <li className="flex items-center justify-between gap-3 py-2.5" key={pkg.id}><span className="min-w-0 truncate text-sm text-[#10233A]">{pkg.name}</span><span className="shrink-0 text-xs text-[#6B7A89]">{pkg.status}</span></li>)}</ul> : <p className="mt-2 text-sm text-[#6B7A89]">No packages.</p>}</section>
      <section className="mt-5"><div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold text-[#10233A]">Recent bookings</h3><Link className="text-xs font-semibold text-[#247A54] hover:underline" href={`/dashboard/admin/bookings?managerId=${encodeURIComponent(details.manager.id)}`} onClick={closeDetails}>View all</Link></div>{details.bookings.length ? <ul className="mt-2 divide-y divide-[#E8ECE7]">{details.bookings.map((booking) => <li className="flex items-center justify-between gap-3 py-2.5" key={booking.id}><span className="min-w-0 truncate text-sm text-[#10233A]">{booking.customer.name} · {booking.package.name}</span><Link className="shrink-0 text-xs font-semibold text-[#247A54] hover:underline" href={`/dashboard/admin/bookings/${booking.id}`} onClick={closeDetails}>{booking.status} · {money(booking.totalAmountMinor)}</Link></li>)}</ul> : <p className="mt-2 text-sm text-[#6B7A89]">No bookings.</p>}</section></>}
    </DialogContent></Dialog.Root>
  </div>
}
