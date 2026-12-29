"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ApiError } from "@/lib/api/http"
import { getPublicPackage, type PublicCateringPackage } from "@/lib/api/packages"

const money = (value: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(value)}`

export function PackageDetails({ id }: { id: string }) {
  const [item, setItem] = useState<PublicCateringPackage | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  useEffect(() => {
    let active = true
    getPublicPackage(id).then((value) => { if (active) setItem(value) }).catch((reason: unknown) => { if (active) setError(reason instanceof ApiError && reason.status === 404 ? "This package is no longer available." : reason instanceof ApiError ? reason.message : "Package details could not be loaded. Try again.") }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  if (loading) return <div className="mx-auto min-h-[55vh] max-w-[1140px] px-5 py-12 sm:px-8"><div className="h-80 animate-pulse rounded-2xl bg-[#EEF4EE]" /><div className="mt-6 h-8 w-2/3 animate-pulse rounded bg-[#EEF4EE]" /></div>
  if (error || !item) return <section className="mx-auto flex min-h-[55vh] max-w-[1140px] flex-col items-start justify-center px-5 py-12 sm:px-8"><h1 className="text-2xl font-semibold text-[#10233A]">Package unavailable</h1><p className="mt-2 text-sm text-[#6B7A89]">{error || "This package could not be found."}</p><Link className="mt-5 rounded-full bg-[#2B8A61] px-5 py-3 text-sm font-semibold text-white" href="/packages">Browse packages</Link></section>

  return <article className="bg-[#F8F9F5]">
    <div className="mx-auto max-w-[1140px] px-5 py-8 sm:px-8 sm:py-12 xl:px-0">
      <Link className="inline-flex min-h-10 items-center text-sm font-semibold text-[#247A54] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-[#2B8A61]" href="/packages">← All packages</Link>
      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,.8fr)] lg:items-start">
        <div>
          <div className="relative aspect-[1.55] overflow-hidden rounded-2xl bg-[#EEF4EE]">
            {item.images[0] ? <Image alt={`${item.name} catering spread`} className="object-cover" fill priority sizes="(max-width: 1024px) 100vw, 65vw" src={item.images[0]} unoptimized /> : <div className="flex size-full items-center justify-center text-sm text-[#6B7A89]">Package photo coming soon</div>}
          </div>
          {item.images.length > 1 && <div aria-label="More package images" className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">{item.images.slice(1).map((image, index) => <div className="relative aspect-[1.45] overflow-hidden rounded-lg bg-[#EEF4EE]" key={`${image}-${index}`}><Image alt={`${item.name}, image ${index + 2}`} className="object-cover" fill sizes="(max-width: 640px) 30vw, 180px" src={image} unoptimized /></div>)}</div>}
          <div className="mt-8"><span className="inline-flex rounded-full bg-[#DFF3E5] px-3 py-1.5 text-xs font-semibold text-[#247A54]">{item.categoryName}</span><h1 className="mt-3 text-3xl font-semibold tracking-[-.035em] text-[#10233A] sm:text-4xl">{item.name}</h1><p className="mt-4 whitespace-pre-line text-[15px] leading-7 text-[#526273]">{item.description}</p></div>
          {item.additionalInfo && <section className="mt-8 rounded-xl border border-[#D9E0D8] bg-white p-5 sm:p-6"><h2 className="text-lg font-semibold text-[#10233A]">Additional information</h2><p className="mt-2 whitespace-pre-line text-sm leading-6 text-[#526273]">{item.additionalInfo}</p></section>}
        </div>
        <aside className="space-y-5 lg:sticky lg:top-24">
          <section className="rounded-xl border border-[#D9E0D8] bg-white p-5 shadow-[0_2px_5px_rgba(6,27,49,.06)] sm:p-6"><p className="text-xs font-medium text-[#6B7A89]">Price per person</p><p className="mt-1 text-3xl font-bold tracking-[-.03em] text-[#061B31]">{money(item.pricePerPerson)}</p><p className="mt-1 text-xs text-[#6B7A89]">Minimum order: {item.minimumGuests} guests</p><Link className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-[#2B8A61] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#247A54] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#2B8A61]" href={`/dashboard/customer/bookings/new?packageId=${encodeURIComponent(item.id)}`}>Book this package</Link><p className="mt-3 text-center text-xs leading-5 text-[#6B7A89]">Sign in to continue with a booking request.</p></section>
          <section className="rounded-xl border border-[#D9E0D8] bg-white p-5 sm:p-6"><h2 className="text-sm font-semibold text-[#10233A]">Catering manager</h2><div className="mt-4 flex items-center gap-3">{item.manager.image ? <Image alt="" aria-hidden className="size-11 rounded-full object-cover" height={44} src={item.manager.image} unoptimized width={44} /> : <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-full bg-[#DFF3E5] text-sm font-bold text-[#247A54]">{item.manager.name.trim().charAt(0).toUpperCase()}</span>}<div><p className="font-semibold text-[#10233A]">{item.manager.name}</p><p className="mt-0.5 text-xs text-[#6B7A89]">CaterPro catering manager</p></div></div></section>
        </aside>
      </div>
      <section className="mt-12 border-t border-[#D9E0D8] pt-8 sm:mt-14" aria-labelledby="menu-heading"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-medium text-[#247A54]">Included in this package</p><h2 className="mt-1 text-2xl font-semibold tracking-[-.025em] text-[#10233A]" id="menu-heading">The menu</h2></div><p className="text-sm text-[#6B7A89]">{item.menuItems.length} {item.menuItems.length === 1 ? "item" : "items"}</p></div>
        {item.menuItems.length ? <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{item.menuItems.map((menuItem, index) => <article className="overflow-hidden rounded-xl border border-[#D9E0D8] bg-white" key={menuItem.id ?? `${menuItem.name}-${index}`}>{menuItem.imageUrl && <div className="relative aspect-[1.8] bg-[#EEF4EE]"><Image alt={menuItem.name} className="object-cover" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" src={menuItem.imageUrl} unoptimized /></div>}<div className="p-4"><p className="text-[11px] font-semibold text-[#247A54]">{menuItem.foodCategory}</p><h3 className="mt-1 text-base font-semibold text-[#10233A]">{menuItem.name}</h3>{menuItem.description && <p className="mt-2 text-sm leading-5 text-[#6B7A89]">{menuItem.description}</p>}</div></article>)}</div> : <p className="mt-5 rounded-xl border border-dashed border-[#BFCBBF] bg-white p-6 text-sm text-[#6B7A89]">Menu details have not been added for this package.</p>}</section>
    </div>
  </article>
}
