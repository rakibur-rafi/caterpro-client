"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent } from "@workspace/ui/components/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { deletePackage } from "@/lib/actions/packages"
import { getManagerPackage, getManagerPackages, type CateringPackage, type PackageStatus } from "@/lib/api/packages"

const statusLabel: Record<PackageStatus, string> = { published: "Published", unpublished: "Unpublished" }
const price = (minor: number) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(minor / 100)

export function ManagerPackages() {
  const [items, setItems] = useState<CateringPackage[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [busy, setBusy] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selectedPackage, setSelectedPackage] = useState<CateringPackage | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const result = await getManagerPackages(page, filter === "all" ? undefined : filter as PackageStatus)
      setItems(result.data)
      setTotalPages(result.meta?.totalPages ?? 1)
      setTotalItems(result.meta?.totalItems ?? result.data.length)
    } catch { toast.error("Packages could not be loaded. Retry in a moment.") }
    finally { setLoading(false) }
  }, [filter, page])

  useEffect(() => { void load() }, [load])
  useEffect(() => {
    if (!selectedId) { setSelectedPackage(null); return }
    let current = true
    setDetailsLoading(true)
    setDetailsError(false)
    getManagerPackage(selectedId).then(item => { if (current) setSelectedPackage(item) }).catch(() => { if (current) { setDetailsError(true); toast.error("Package details could not be loaded.") } }).finally(() => { if (current) setDetailsLoading(false) })
    return () => { current = false }
  }, [selectedId])

  async function remove(pkg: CateringPackage) {
    if (!window.confirm(`Delete “${pkg.name}”? Existing booking history will be preserved.`)) return
    setBusy(pkg.id)
    try {
      await deletePackage(pkg.id)
      setItems(rows => rows.filter(row => row.id !== pkg.id))
      setTotalItems(value => Math.max(0, value - 1))
      if (items.length === 1 && page > 1) setPage(value => value - 1)
      if (selectedId === pkg.id) setSelectedId(null)
      toast.success("Package deleted. Existing booking history is preserved.")
    } catch { toast.error("The package could not be deleted.") }
    finally { setBusy(null) }
  }

  return <div className="space-y-6">
    <header className="flex flex-col gap-4 border-b border-[#D9E0D8] pb-6 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-medium text-[#247A54]">Manager workspace</p><h1 className="mt-1 text-3xl font-semibold tracking-[-0.035em] text-[#10233A]">Catering packages</h1><p className="mt-2 max-w-xl text-sm leading-6 text-[#6B7A89]">Keep your offers and menus up to date for upcoming events.</p></div><Link className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#2B8A61] px-5 text-sm font-semibold text-white hover:bg-[#247A54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61]" href="/dashboard/manager/packages/create">Create package</Link></header>
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-[#6B7A89]">{totalItems} {totalItems === 1 ? "package" : "packages"}</p><div className="flex items-center gap-2 text-sm text-[#6B7A89]"><label htmlFor="package-status">Show</label><Select onValueChange={value => { setFilter(value ?? "all"); setPage(1) }} value={filter}><SelectTrigger aria-label="Filter packages by status" className="min-h-10 w-44" id="package-status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All packages</SelectItem><SelectItem value="published">Published</SelectItem><SelectItem value="unpublished">Unpublished</SelectItem></SelectContent></Select></div></div>
    {loading ? <div aria-live="polite" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map(row => <div className="h-80 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" key={row} />)}</div> : items.length === 0 ? <section className="rounded-xl border border-[#D9E0D8] bg-white px-6 py-12 text-center"><h2 className="text-lg font-semibold text-[#10233A]">{filter === "all" ? "No packages yet" : `No ${filter} packages`}</h2><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#6B7A89]">{filter === "all" ? "Create your first package to add a price, guest minimum, and included menu." : "Choose another status to see more packages."}</p>{filter === "all" && <Link className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-[#2B8A61] px-4 text-sm font-semibold text-white hover:bg-[#247A54]" href="/dashboard/manager/packages/create">Create your first package</Link>}</section> : <><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{items.map(pkg => <article className="overflow-hidden rounded-xl border border-[#D9E0D8] bg-white transition-shadow hover:shadow-[0_8px_18px_rgba(6,27,49,0.07)]" key={pkg.id}><div className="relative aspect-[16/9] bg-[#EEF4EE]">{pkg.images[0] ? <Image alt={pkg.name} className="object-cover" fill sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw" src={pkg.images[0]} unoptimized /> : <div className="flex h-full items-center justify-center text-sm text-[#6B7A89]">No package image</div>}<span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${pkg.status === "published" ? "bg-[#DFF3E5] text-[#185C3F]" : "bg-white text-[#526174]"}`}>{statusLabel[pkg.status]}</span></div><div className="space-y-4 p-4"><div><h2 className="text-lg font-semibold text-[#10233A]">{pkg.name}</h2><p className="mt-1 line-clamp-2 text-sm leading-5 text-[#6B7A89]">{pkg.description}</p></div><div className="flex items-end justify-between border-t border-[#D9E0D8] pt-3"><p className="text-sm text-[#6B7A89]">Minimum {pkg.minimumGuests} guests<span className="block text-base font-semibold text-[#10233A]">{price(pkg.pricePerPersonMinor)} <span className="text-xs font-normal">per person</span></span></p><p className="text-sm text-[#6B7A89]">{pkg.menuItems.length} menu {pkg.menuItems.length === 1 ? "item" : "items"}</p></div><div className="flex flex-wrap gap-2"><Button className="min-h-10 rounded-lg" onClick={() => setSelectedId(pkg.id)} variant="outline">View package</Button><Link className="inline-flex min-h-10 items-center rounded-lg border border-[#D9E0D8] px-3 text-sm font-medium text-[#10233A] hover:bg-[#F8F9F5]" href={`/dashboard/manager/packages/${pkg.id}/edit`}>Edit</Link><Button className="min-h-10 rounded-lg text-red-700 hover:bg-red-50" disabled={busy === pkg.id} onClick={() => void remove(pkg)} variant="ghost">{busy === pkg.id ? "Deleting…" : "Delete"}</Button></div></div></article>)}</div><nav aria-label="Package pages" className="flex items-center justify-between border-t border-[#D9E0D8] pt-4"><p className="text-sm text-[#6B7A89]">Page {page} of {Math.max(1, totalPages)}</p><div className="flex gap-2"><Button className="min-h-10 rounded-lg" disabled={page <= 1 || loading} onClick={() => setPage(value => value - 1)} variant="outline">Previous</Button><Button className="min-h-10 rounded-lg" disabled={page >= totalPages || loading} onClick={() => setPage(value => value + 1)} variant="outline">Next</Button></div></nav></>}

    <Dialog.Root onOpenChange={open => { if (!open) setSelectedId(null) }} open={selectedId !== null}><DialogContent aria-describedby="manager-package-description" aria-labelledby="manager-package-title" className="sm:max-w-3xl"><div className="flex items-start justify-between gap-4"><div><Dialog.Title className="text-xl font-semibold tracking-[-0.02em] text-[#10233A]" id="manager-package-title">Package details</Dialog.Title><Dialog.Description className="mt-1 text-sm leading-5 text-[#6B7A89]" id="manager-package-description">Review the package information and included menu.</Dialog.Description></div><Dialog.Close aria-label="Close package details" className="flex size-10 shrink-0 items-center justify-center rounded-lg text-xl text-[#6B7A89] hover:bg-[#F0F3EE] focus-visible:outline-2 focus-visible:outline-[#2B8A61]">×</Dialog.Close></div>{detailsLoading || (!selectedPackage && !detailsError) ? <div aria-live="polite" className="mt-5 space-y-3"><div className="h-44 animate-pulse rounded-xl bg-[#EEF4EE]" /><div className="h-5 w-1/2 animate-pulse rounded bg-[#EEF4EE]" /></div> : detailsError ? <div className="mt-5 rounded-xl border border-[#E2B5A9] bg-[#FFF8F6] p-4 text-sm text-[#7D3021]">Package details could not be loaded. Close this window and try again.</div> : selectedPackage && <PackageDetails item={selectedPackage} />}</DialogContent></Dialog.Root>
  </div>
}

function PackageDetails({ item }: { item: CateringPackage }) {
  return <div className="mt-5 space-y-5">{item.images[0] && <div className="relative aspect-[16/7] overflow-hidden rounded-xl bg-[#EEF4EE]"><Image alt={item.name} className="object-cover" fill sizes="(max-width: 768px) 100vw, 680px" src={item.images[0]} unoptimized /></div>}<div><p className={`text-xs font-semibold ${item.status === "published" ? "text-[#247A54]" : "text-[#6B7A89]"}`}>{item.status === "published" ? "Published" : "Unpublished"}</p><h2 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-[#10233A]">{item.name}</h2><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#526174]">{item.description}</p></div><div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F8F9F5] p-4"><div><p className="text-xs text-[#6B7A89]">Price per person</p><p className="mt-1 font-semibold text-[#10233A]">{price(item.pricePerPersonMinor)}</p></div><div><p className="text-xs text-[#6B7A89]">Minimum guests</p><p className="mt-1 font-semibold text-[#10233A]">{item.minimumGuests}</p></div></div>{item.additionalInfo && <div><h3 className="text-sm font-semibold text-[#10233A]">Additional information</h3><p className="mt-1 whitespace-pre-wrap text-sm leading-5 text-[#526174]">{item.additionalInfo}</p></div>}<section><h3 className="text-base font-semibold text-[#10233A]">Included menu</h3>{item.menuItems.length ? <div className="mt-3 grid gap-3 sm:grid-cols-2">{item.menuItems.map(menu => <article className="flex gap-3 rounded-xl border border-[#D9E0D8] p-3" key={menu.id}>{menu.imageUrl && <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-[#EEF4EE]"><Image alt={menu.name} className="object-cover" fill sizes="64px" src={menu.imageUrl} unoptimized /></div>}<div><p className="text-[11px] font-medium text-[#247A54]">{menu.foodCategory}</p><h4 className="mt-0.5 text-sm font-semibold text-[#10233A]">{menu.name}</h4>{menu.description && <p className="mt-1 text-xs leading-4 text-[#6B7A89]">{menu.description}</p>}</div></article>)}</div> : <p className="mt-2 text-sm text-[#6B7A89]">No menu items added.</p>}</section></div>
}
