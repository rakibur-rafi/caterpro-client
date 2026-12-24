"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { ApiError } from "@/lib/api/http"
import { getCategories, getPublicPackages, type PublicCateringPackage } from "@/lib/api/packages"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"

type Category = { id: string; name: string }
type Meta = { page: number; limit: number; totalItems: number; totalPages: number }
const money = (value: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(value)}`

function PackageCard({ item }: { item: PublicCateringPackage }) {
  return <article className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#D9E0D8] bg-white shadow-[0_2px_5px_rgba(6,27,49,.07)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(6,27,49,.12)] motion-reduce:transform-none motion-reduce:transition-none">
    <Link aria-label={`View ${item.name} package details`} className="relative block aspect-[1.55] overflow-hidden bg-[#EEF4EE] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#2B8A61]" href={`/packages/${item.id}`}>
      {item.images[0] ? <Image alt={item.name} className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" src={item.images[0]} unoptimized /> : <div aria-label="No package image available" className="flex size-full items-center justify-center text-sm text-[#6B7A89]">Package photo coming soon</div>}
      <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#247A54] shadow-sm">{item.categoryName}</span>
    </Link>
    <div className="flex flex-1 flex-col p-5">
      <h2 className="line-clamp-1 text-[19px] font-semibold tracking-[-.02em] text-[#10233A]">{item.name}</h2>
      <p className="mt-2 line-clamp-2 min-h-10 text-[13px] leading-5 text-[#6B7A89]">{item.description}</p>
      <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[#E8ECE7] pt-4">
        <div><dt className="text-[11px] text-[#6B7A89]">Price per person</dt><dd className="mt-1 text-[17px] font-bold text-[#061B31]">{money(item.pricePerPerson)}</dd></div>
        <div><dt className="text-[11px] text-[#6B7A89]">Minimum guests</dt><dd className="mt-1 text-[15px] font-semibold text-[#10233A]">{item.minimumGuests} guests</dd></div>
      </dl>
      <Link className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[#2B8A61] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#247A54] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#2B8A61]" href={`/packages/${item.id}`}>View details</Link>
    </div>
  </article>
}

export function PackageBrowser({ initialParams }: { initialParams: Record<string, string> }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const urlParams = searchParams.toString()
  const appliedSearchRef = useRef(initialParams.search ?? "")
  const [categories, setCategories] = useState<Category[]>([])
  const [items, setItems] = useState<PublicCateringPackage[]>([])
  const [meta, setMeta] = useState<Meta>({ page: Number(initialParams.page) || 1, limit: 9, totalItems: 0, totalPages: 0 })
  const [query, setQuery] = useState(initialParams.search ?? "")
  const [appliedSearch, setAppliedSearch] = useState(initialParams.search ?? "")
  const [category, setCategory] = useState(initialParams.category ?? "")
  const [minPrice, setMinPrice] = useState(initialParams.minPrice ?? "")
  const [maxPrice, setMaxPrice] = useState(initialParams.maxPrice ?? "")
  const [sort, setSort] = useState(initialParams.sortOrder === "desc" ? "high-to-low" : "low-to-high")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const params = new URLSearchParams(urlParams)
    const urlSearch = params.get("search") ?? ""
    if (urlSearch !== appliedSearchRef.current) {
      appliedSearchRef.current = urlSearch
      setAppliedSearch(urlSearch)
      setQuery(urlSearch)
    }
    setCategory(params.get("category") ?? "")
    setMinPrice(params.get("minPrice") ?? "")
    setMaxPrice(params.get("maxPrice") ?? "")
    setSort(params.get("sortOrder") === "desc" ? "high-to-low" : "low-to-high")
    setMeta((current) => ({ ...current, page: Math.max(1, Number(params.get("page")) || 1) }))
  }, [urlParams])

  useEffect(() => {
    const normalizedQuery = query.trim()
    if (normalizedQuery === appliedSearchRef.current) return
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(urlParams)
      if (normalizedQuery) params.set("search", normalizedQuery)
      else params.delete("search")
      params.delete("page")
      router.replace(`/packages${params.size ? `?${params.toString()}` : ""}`, { scroll: false })
    }, 5000)
    return () => window.clearTimeout(timer)
  }, [query, router, urlParams])

  useEffect(() => { getCategories().then(setCategories).catch(() => setCategories([])) }, [])
  useEffect(() => {
    let active = true
    const params = new URLSearchParams({ page: String(meta.page), limit: "9", sortBy: "price", sortOrder: sort === "high-to-low" ? "desc" : "asc" })
    if (appliedSearch) params.set("search", appliedSearch)
    if (category) params.set("category", category)
    if (minPrice) params.set("minPrice", minPrice)
    if (maxPrice) params.set("maxPrice", maxPrice)
    setLoading(true); setError("")
    getPublicPackages(params).then((result) => { if (active) { setItems(result.data); setMeta((current) => ({ ...current, ...(result.meta ?? {}) })) } }).catch((reason: unknown) => { if (active) setError(reason instanceof ApiError ? reason.message : "Packages could not be loaded. Try again.") }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [meta.page, appliedSearch, category, minPrice, maxPrice, sort, revision])

  function updateFilter(key: "category" | "minPrice" | "maxPrice", value: string) {
    const params = new URLSearchParams(urlParams)
    if (value) params.set(key, value)
    else params.delete(key)
    params.delete("page")
    params.set("sortBy", "price")
    params.set("sortOrder", sort === "high-to-low" ? "desc" : "asc")
    router.replace(`/packages?${params.toString()}`, { scroll: false })
  }
  function updateSort(value: string | null) {
    if (value !== "low-to-high" && value !== "high-to-low") return
    const params = new URLSearchParams(urlParams)
    params.set("sortBy", "price")
    params.set("sortOrder", value === "high-to-low" ? "desc" : "asc")
    params.delete("page")
    router.replace(`/packages?${params.toString()}`, { scroll: false })
  }
  function clearFilters() {
    appliedSearchRef.current = ""
    setQuery("")
    setAppliedSearch("")
    setCategory("")
    setMinPrice("")
    setMaxPrice("")
    setSort("low-to-high")
    setMeta((current) => ({ ...current, page: 1 }))
    router.replace("/packages", { scroll: false })
  }
  function goToPage(page: number) {
    const params = new URLSearchParams(urlParams)
    params.set("page", String(page))
    router.push(`/packages?${params.toString()}`, { scroll: false })
  }
  return <div className="bg-[#F8F9F5]">
    <section className="bg-[#061B31] px-5 py-12 text-white sm:px-8 sm:py-16">
      <div className="mx-auto max-w-[1140px]"><p className="text-sm font-medium text-[#8CE0B4]">Find the right spread</p><h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-[-.04em] sm:text-5xl">Catering for the moments that matter.</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-[#DCE6EC] sm:text-base">Compare menus, guest minimums, and per-person prices from CaterPro managers.</p></div>
    </section>
    <section className="mx-auto max-w-[1140px] px-5 py-9 sm:px-8 sm:py-12 xl:px-0" aria-label="Catering packages">
      <div className="grid gap-4 rounded-xl border border-[#D9E0D8] bg-white p-4 shadow-sm sm:grid-cols-[minmax(0,1fr)_230px] sm:items-end sm:p-5">
        <label className="space-y-1.5 text-xs font-semibold text-[#10233A]">Search packages<input className="min-h-11 w-full rounded-lg border border-[#D9E0D8] px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-[#2B8A61]" onChange={(event) => setQuery(event.target.value)} placeholder="Search by package name" type="search" value={query} /><span className="block text-[11px] font-normal text-[#6B7A89]">Results update 5 seconds after you stop typing.</span></label>
        <div className="space-y-1.5 text-xs font-semibold text-[#10233A]"><span className="block">Sort packages</span><Select onValueChange={updateSort} value={sort}><SelectTrigger aria-label="Sort packages by price" className="min-h-11 w-full rounded-lg border-[#D9E0D8] bg-white px-3 text-sm font-normal"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="low-to-high">Price: low to high</SelectItem><SelectItem value="high-to-low">Price: high to low</SelectItem></SelectContent></Select></div>
      </div>
      <div className="mt-7 grid gap-7 lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start">
        <aside aria-label="Package filters" className="rounded-xl border border-[#D9E0D8] bg-white p-5 shadow-sm lg:sticky lg:top-24"><div className="flex items-center justify-between gap-3"><h2 className="text-base font-semibold text-[#10233A]">Filters</h2><button className="min-h-9 rounded-full px-3 text-xs font-semibold text-[#247A54] hover:bg-[#EEF4EE] focus-visible:outline-2 focus-visible:outline-[#2B8A61]" onClick={clearFilters} type="button">Clear filters</button></div>
          <div className="mt-5 space-y-5"><div className="space-y-1.5 text-xs font-semibold text-[#10233A]"><span className="block">Category</span><Select onValueChange={(value) => { const next = value === "all" ? "" : value ?? ""; setCategory(next); updateFilter("category", next) }} value={category || "all"}><SelectTrigger aria-label="Filter by category" className="min-h-11 w-full rounded-lg border-[#D9E0D8] bg-white px-3 text-sm font-normal"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All categories</SelectItem>{categories.map((entry) => <SelectItem key={entry.id} value={entry.name}>{entry.name}</SelectItem>)}</SelectContent></Select></div>
            <fieldset className="space-y-2"><legend className="text-xs font-semibold text-[#10233A]">Price per person</legend><label className="block space-y-1.5 text-xs text-[#6B7A89]">Minimum<input className="min-h-11 w-full rounded-lg border border-[#D9E0D8] px-3 text-sm text-[#10233A] outline-none focus-visible:ring-2 focus-visible:ring-[#2B8A61]" inputMode="decimal" min="0" onChange={(event) => { const next = event.target.value; setMinPrice(next); updateFilter("minPrice", next) }} placeholder="No minimum" type="number" value={minPrice} /></label><label className="block space-y-1.5 text-xs text-[#6B7A89]">Maximum<input className="min-h-11 w-full rounded-lg border border-[#D9E0D8] px-3 text-sm text-[#10233A] outline-none focus-visible:ring-2 focus-visible:ring-[#2B8A61]" inputMode="decimal" min="0" onChange={(event) => { const next = event.target.value; setMaxPrice(next); updateFilter("maxPrice", next) }} placeholder="No maximum" type="number" value={maxPrice} /></label></fieldset>
          </div>
        </aside>
        <main className="min-w-0"><div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-xl font-semibold tracking-[-.02em] text-[#10233A]">Available packages</h2><p aria-live="polite" className="text-sm text-[#6B7A89]">{loading ? "Updating results…" : `${meta.totalItems} ${meta.totalItems === 1 ? "package" : "packages"} available`}</p></div>
          {error ? <div className="mt-5 rounded-xl border border-[#E8B8B3] bg-white p-6 text-sm text-[#8D2B22]" role="alert"><p>{error}</p><button className="mt-3 font-semibold underline" onClick={() => setRevision((value) => value + 1)} type="button">Try again</button></div> : loading && !items.length ? <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading packages">{Array.from({ length: 6 }, (_, index) => <div className="h-[390px] animate-pulse rounded-xl border border-[#D9E0D8] bg-white" key={index} />)}</div> : items.length ? <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{items.map((item) => <PackageCard item={item} key={item.id} />)}</div> : <div className="mt-5 rounded-xl border border-dashed border-[#BFCBBF] bg-white px-5 py-14 text-center"><h3 className="text-lg font-semibold text-[#10233A]">No packages match these filters</h3><p className="mt-2 text-sm text-[#6B7A89]">Try a different category or price range.</p><button className="mt-5 rounded-full bg-[#2B8A61] px-5 py-2.5 text-sm font-semibold text-white" onClick={clearFilters} type="button">Clear filters</button></div>}
          {meta.totalPages > 1 && <nav aria-label="Package pages" className="mt-9 flex items-center justify-center gap-3"><button className="min-h-11 rounded-full border border-[#D9E0D8] bg-white px-4 text-sm font-semibold disabled:opacity-40" disabled={meta.page <= 1 || loading} onClick={() => goToPage(meta.page - 1)} type="button">Previous</button><span className="text-sm text-[#6B7A89]">Page {meta.page} of {meta.totalPages}</span><button className="min-h-11 rounded-full border border-[#D9E0D8] bg-white px-4 text-sm font-semibold disabled:opacity-40" disabled={meta.page >= meta.totalPages || loading} onClick={() => goToPage(meta.page + 1)} type="button">Next</button></nav>}
        </main>
      </div>
    </section>
  </div>
}
