"use client"

import Image from "next/image"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { setPackageStatus } from "@/lib/actions/packages"
import { getAdminPackages, type CateringPackage, type PackageStatus } from "@/lib/api/packages"

const price = (minor: number) => new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(minor / 100)

export function AdminPackages() {
  const [packages, setPackages] = useState<CateringPackage[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [busy, setBusy] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    try {
      const result = await getAdminPackages(page)
      setPackages(result.data)
      setTotalItems(result.meta?.totalItems ?? result.data.length)
      setTotalPages(result.meta?.totalPages ?? 1)
    } catch { setFailed(true) }
    finally { setLoading(false) }
  }, [page])

  useEffect(() => { void load() }, [load])

  async function changeStatus(item: CateringPackage, status: PackageStatus) {
    if (item.status === status) return
    setBusy(item.id)
    try {
      const updated = await setPackageStatus(item.id, status)
      setPackages(rows => rows.map(row => row.id === updated.id ? updated : row))
      toast.success(`Package set to ${status}.`)
    } catch { toast.error("Package status could not be changed.") }
    finally { setBusy(null) }
  }

  return <div className="space-y-6"><header className="border-b border-[#D9E0D8] pb-6"><p className="text-sm font-medium text-[#247A54]">Platform oversight</p><h1 className="mt-1 text-3xl font-semibold tracking-[-0.035em] text-[#10233A]">Catering packages</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[#6B7A89]">Review marketplace packages and control whether each one is published.</p></header>
    <p className="text-sm text-[#6B7A89]">{totalItems} {totalItems === 1 ? "package" : "packages"}</p>
    {loading ? <div aria-live="polite" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map(index => <div className="h-72 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" key={index} />)}</div> : failed ? <section className="rounded-xl border border-[#E2B5A9] bg-white p-8 text-center"><h2 className="font-semibold text-[#10233A]">Packages could not load</h2><p className="mt-1 text-sm text-[#6B7A89]">Check the connection and try again.</p><Button className="mt-4 rounded-lg" onClick={() => void load()} variant="outline">Retry</Button></section> : packages.length === 0 ? <section className="rounded-xl border border-[#D9E0D8] bg-white p-10 text-center"><h2 className="font-semibold text-[#10233A]">No packages to review</h2><p className="mt-1 text-sm text-[#6B7A89]">Manager packages will appear here.</p></section> : <><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{packages.map(item => <article className="overflow-hidden rounded-xl border border-[#D9E0D8] bg-white" key={item.id}><div className="relative aspect-[16/9] bg-[#EEF4EE]">{item.images[0] ? <Image alt={item.name} className="object-cover" fill sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw" src={item.images[0]} unoptimized /> : <div className="flex h-full items-center justify-center text-sm text-[#6B7A89]">No package image</div>}</div><div className="space-y-4 p-4"><div><div className="flex items-start justify-between gap-3"><h2 className="text-lg font-semibold text-[#10233A]">{item.name}</h2><span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.status === "published" ? "bg-[#DFF3E5] text-[#185C3F]" : "bg-[#F0F3EE] text-[#526174]"}`}>{item.status}</span></div><p className="mt-1 line-clamp-2 text-sm leading-5 text-[#6B7A89]">{item.description}</p></div><div className="flex items-center justify-between border-t border-[#E7EBE6] pt-3 text-sm"><span className="font-semibold text-[#10233A]">{price(item.pricePerPersonMinor)} <span className="font-normal text-[#6B7A89]">per person</span></span><span className="text-[#6B7A89]">{item.minimumGuests}+ guests</span></div><div className="flex items-center gap-3"><label className="text-sm font-medium text-[#526174]" htmlFor={`status-${item.id}`}>Status</label><Select disabled={busy === item.id} onValueChange={value => { if (value === "published" || value === "unpublished") void changeStatus(item, value) }} value={item.status}><SelectTrigger aria-label={`Status for ${item.name}`} className="min-h-10 flex-1" id={`status-${item.id}`}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="published">Published</SelectItem><SelectItem value="unpublished">Unpublished</SelectItem></SelectContent></Select>{busy === item.id && <span aria-live="polite" className="text-xs text-[#6B7A89]">Saving…</span>}</div></div></article>)}</div><nav aria-label="Package pages" className="flex items-center justify-between border-t border-[#D9E0D8] pt-4"><p className="text-sm text-[#6B7A89]">Page {page} of {Math.max(1, totalPages)}</p><div className="flex gap-2"><Button className="min-h-10 rounded-lg" disabled={page <= 1 || loading} onClick={() => setPage(value => value - 1)} variant="outline">Previous</Button><Button className="min-h-10 rounded-lg" disabled={page >= totalPages || loading} onClick={() => setPage(value => value + 1)} variant="outline">Next</Button></div></nav></>}</div>
}
