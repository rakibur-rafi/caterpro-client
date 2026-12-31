"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent } from "@workspace/ui/components/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { deleteAdminPackage, setPackageStatus } from "@/lib/actions/packages"
import { getAdminPackage, getAdminPackages, type CateringPackage, type PackageStatus } from "@/lib/api/packages"
import { PackageDetails } from "@/components/manager-packages/ManagerPackages"

const statusLabel: Record<PackageStatus, string> = { published: "Published", unpublished: "Unpublished" }
const price = (amount: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amount)}`

export function AdminPackages({ managerId = "" }: { managerId?: string }) {
  const [packages, setPackages] = useState<CateringPackage[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [appliedSearch, setAppliedSearch] = useState("")
  const [status, setStatus] = useState<"all" | PackageStatus>("all")
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [busy, setBusy] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selectedPackage, setSelectedPackage] = useState<CateringPackage | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    try {
      const result = await getAdminPackages({ page, managerId, search: appliedSearch, status })
      setPackages(result.data)
      setTotalItems(result.meta?.totalItems ?? result.data.length)
      setTotalPages(result.meta?.totalPages ?? 1)
    } catch { setFailed(true) }
    finally { setLoading(false) }
  }, [page, managerId, appliedSearch, status])

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPage(1)
    setAppliedSearch(search.trim())
  }

  function clearFilters() {
    setSearch("")
    setAppliedSearch("")
    setStatus("all")
    setPage(1)
  }

  useEffect(() => { void load() }, [load])
  useEffect(() => {
    if (!selectedId) { setSelectedPackage(null); return }
    let current = true
    setDetailsLoading(true)
    setDetailsError(false)
    getAdminPackage(selectedId).then(item => { if (current) setSelectedPackage(item) }).catch(() => { if (current) setDetailsError(true) }).finally(() => { if (current) setDetailsLoading(false) })
    return () => { current = false }
  }, [selectedId])

  async function changeStatus(item: CateringPackage, status: PackageStatus) {
    if (item.status === status) return
    setBusy(item.id)
    try {
      const updated = await setPackageStatus(item.id, status)
      setPackages(rows => rows.map(row => row.id === updated.id ? updated : row))
      setSelectedPackage(current => current?.id === updated.id ? updated : current)
      toast.success(`Package set to ${statusLabel[status].toLowerCase()}.`)
    } catch { toast.error("Package status could not be changed.") }
    finally { setBusy(null) }
  }

  async function remove(item: CateringPackage) {
    if (!window.confirm(`Delete “${item.name}”? Existing booking history will be preserved.`)) return
    setBusy(item.id)
    try {
      await deleteAdminPackage(item.id)
      setPackages(rows => rows.filter(row => row.id !== item.id))
      setTotalItems(value => Math.max(0, value - 1))
      if (packages.length === 1 && page > 1) setPage(value => value - 1)
      if (selectedId === item.id) setSelectedId(null)
      toast.success("Package deleted. Existing booking history is preserved.")
    } catch { toast.error("The package could not be deleted.") }
    finally { setBusy(null) }
  }

  return <div className="space-y-6">
    <header className="flex flex-col gap-4 border-b border-[#D9E0D8] pb-6 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-medium text-[#247A54]">Platform oversight</p><h1 className="mt-1 text-3xl font-semibold tracking-[-0.035em] text-[#10233A]">Catering packages</h1><p className="mt-2 max-w-xl text-sm leading-6 text-[#6B7A89]">{managerId ? "Packages owned by this catering manager." : "Review, edit, and manage marketplace packages."}</p>{managerId && <Link className="mt-2 inline-flex min-h-9 items-center text-sm font-semibold text-[#247A54] hover:underline" href="/dashboard/admin/packages">View all packages</Link>}</div><p className="text-sm text-[#6B7A89]">{totalItems} {totalItems === 1 ? "package" : "packages"}</p></header>
    <form className="grid gap-3 rounded-xl border border-[#D9E0D8] bg-white p-3 sm:grid-cols-[minmax(0,1fr)_12rem_auto_auto] sm:items-end sm:p-4" onSubmit={applyFilters}><label className="block text-xs font-medium text-[#526174]" htmlFor="admin-package-search">Search packages<input className="mt-1.5 min-h-11 w-full rounded-lg border border-[#D9E0D8] px-3 text-sm text-[#10233A] outline-none focus:border-[#2B8A61] focus:ring-2 focus:ring-[#2B8A61]/20" id="admin-package-search" maxLength={120} onChange={(event) => setSearch(event.target.value)} placeholder="Name or description" type="search" value={search} /></label><label className="block text-xs font-medium text-[#526174]" htmlFor="admin-package-status">Visibility<select className="mt-1.5 min-h-11 w-full rounded-lg border border-[#D9E0D8] bg-white px-3 text-sm text-[#10233A] outline-none focus:border-[#2B8A61] focus:ring-2 focus:ring-[#2B8A61]/20" id="admin-package-status" onChange={(event) => { setStatus(event.target.value as "all" | PackageStatus); setPage(1) }} value={status}><option value="all">All packages</option><option value="published">Published</option><option value="unpublished">Unpublished</option></select></label><Button className="min-h-11 rounded-lg bg-[#2B8A61] px-5 text-white hover:bg-[#247A54]" type="submit">Search</Button><Button className="min-h-11 rounded-lg" disabled={!search && !appliedSearch && status === "all"} onClick={clearFilters} type="button" variant="outline">Clear</Button></form>
    {loading ? <div aria-live="polite" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map(index => <div className="h-80 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" key={index} />)}</div> : failed ? <section className="rounded-xl border border-[#E2B5A9] bg-white p-8 text-center"><h2 className="font-semibold text-[#10233A]">Packages could not load</h2><p className="mt-1 text-sm text-[#6B7A89]">Check the connection and try again.</p><Button className="mt-4 rounded-lg" onClick={() => void load()} variant="outline">Retry</Button></section> : packages.length === 0 ? <section className="rounded-xl border border-[#D9E0D8] bg-white p-10 text-center"><h2 className="font-semibold text-[#10233A]">No packages to review</h2><p className="mt-1 text-sm text-[#6B7A89]">Manager packages will appear here.</p></section> : <><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{packages.map(item => <article className="overflow-hidden rounded-xl border border-[#D9E0D8] bg-white transition-shadow hover:shadow-[0_8px_18px_rgba(6,27,49,0.07)]" key={item.id}><div className="relative aspect-[16/9] bg-[#EEF4EE]">{item.images[0] ? <Image alt={item.name} className="object-cover" fill sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw" src={item.images[0]} unoptimized /> : <div className="flex h-full items-center justify-center text-sm text-[#6B7A89]">No package image</div>}<span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${item.status === "published" ? "bg-[#DFF3E5] text-[#185C3F]" : "bg-white text-[#526174]"}`}>{statusLabel[item.status]}</span></div><div className="space-y-4 p-4"><div><h2 className="text-lg font-semibold text-[#10233A]">{item.name}</h2><p className="mt-1 line-clamp-2 text-sm leading-5 text-[#6B7A89]">{item.description}</p></div><div className="flex items-end justify-between border-t border-[#D9E0D8] pt-3"><p className="text-sm text-[#6B7A89]">Minimum {item.minimumGuests} guests<span className="block text-base font-semibold text-[#10233A]">{price(item.pricePerPerson)} <span className="text-xs font-normal">per person</span></span></p><p className="text-sm text-[#6B7A89]">{item.menuItems.length} menu {item.menuItems.length === 1 ? "item" : "items"}</p></div><div className="flex flex-wrap items-center gap-2"><Button className="min-h-10 rounded-lg" onClick={() => setSelectedId(item.id)} variant="outline">View package</Button><Link className="inline-flex min-h-10 items-center rounded-lg border border-[#D9E0D8] px-3 text-sm font-medium text-[#10233A] hover:bg-[#F8F9F5]" href={`/dashboard/admin/packages/${item.id}/edit`}>Edit</Link><Button className="min-h-10 rounded-lg text-red-700 hover:bg-red-50" disabled={busy === item.id} onClick={() => void remove(item)} variant="ghost">{busy === item.id ? "Deleting…" : "Delete"}</Button></div><div className="flex items-center gap-3 border-t border-[#E7EBE6] pt-3"><label className="text-sm font-medium text-[#526174]" htmlFor={`status-${item.id}`}>Status</label><Select disabled={busy === item.id} onValueChange={value => { if (value === "published" || value === "unpublished") void changeStatus(item, value) }} value={item.status}><SelectTrigger aria-label={`Status for ${item.name}`} className="min-h-10 flex-1" id={`status-${item.id}`}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="published">Published</SelectItem><SelectItem value="unpublished">Unpublished</SelectItem></SelectContent></Select></div></div></article>)}</div><nav aria-label="Package pages" className="flex items-center justify-between border-t border-[#D9E0D8] pt-4"><p className="text-sm text-[#6B7A89]">Page {page} of {Math.max(1, totalPages)}</p><div className="flex gap-2"><Button className="min-h-10 rounded-lg" disabled={page <= 1 || loading} onClick={() => setPage(value => value - 1)} variant="outline">Previous</Button><Button className="min-h-10 rounded-lg" disabled={page >= totalPages || loading} onClick={() => setPage(value => value + 1)} variant="outline">Next</Button></div></nav></>}
    <Dialog.Root onOpenChange={open => { if (!open) setSelectedId(null) }} open={selectedId !== null}><DialogContent aria-describedby="admin-package-description" aria-labelledby="admin-package-title" className="sm:max-w-3xl"><div className="flex items-start justify-between gap-4"><div><Dialog.Title className="text-xl font-semibold tracking-[-0.02em] text-[#10233A]" id="admin-package-title">Package details</Dialog.Title><Dialog.Description className="mt-1 text-sm leading-5 text-[#6B7A89]" id="admin-package-description">Review package information and its included menu.</Dialog.Description></div><Dialog.Close aria-label="Close package details" className="flex size-10 shrink-0 items-center justify-center rounded-lg text-xl text-[#6B7A89] hover:bg-[#F0F3EE] focus-visible:outline-2 focus-visible:outline-[#2B8A61]">×</Dialog.Close></div>{detailsLoading || (!selectedPackage && !detailsError) ? <div aria-live="polite" className="mt-5 space-y-3"><div className="h-44 animate-pulse rounded-xl bg-[#EEF4EE]" /><div className="h-5 w-1/2 animate-pulse rounded bg-[#EEF4EE]" /></div> : detailsError ? <div className="mt-5 rounded-xl border border-[#E2B5A9] bg-[#FFF8F6] p-4 text-sm text-[#7D3021]">Package details could not be loaded. Close this window and try again.</div> : selectedPackage && <PackageDetails item={selectedPackage} />}</DialogContent></Dialog.Root>
  </div>
}
