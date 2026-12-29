"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState, type FormEvent } from "react"
import { toast } from "sonner"
import { ApiError } from "@/lib/api/http"
import { getPublicPackage, type PublicCateringPackage } from "@/lib/api/packages"
import { createBooking } from "@/lib/actions/bookings"

const money = (value: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(value)}`

export function BookingForm({ packageId }: { packageId: string }) {
  const router = useRouter()
  const [pkg, setPackage] = useState<PublicCateringPackage | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [eventDate, setEventDate] = useState("")
  const [location, setLocation] = useState("")
  const [guestCount, setGuestCount] = useState("")
  const [eventType, setEventType] = useState("")
  const [contact, setContact] = useState("")
  const [instructions, setInstructions] = useState("")

  useEffect(() => {
    let active = true
    getPublicPackage(packageId).then((result) => { if (active) { setPackage(result); setGuestCount(String(result.minimumGuests)) } }).catch((reason: unknown) => { if (active) setError(reason instanceof ApiError ? reason.message : "Package details could not be loaded.") }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [packageId])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!pkg) return
    const guests = Number(guestCount)
    if (!Number.isSafeInteger(guests) || guests < pkg.minimumGuests) { setError(`This package requires at least ${pkg.minimumGuests} guests.`); return }
    setSaving(true)
    const toastId = toast.loading("Sending your booking request…")
    try {
      const booking = await createBooking({ packageId: pkg.id, event: { date: eventDate, timeZone: "Asia/Dhaka", location: location.trim(), guestCount: guests, ...(eventType.trim() ? { type: eventType.trim() } : {}), ...(contact.trim() ? { contact: contact.trim() } : {}), ...(instructions.trim() ? { instructions: instructions.trim() } : {}) } })
      toast.success("Booking request sent.", { id: toastId })
      router.push(`/dashboard/customer/bookings/${booking.id}`)
    } catch (reason) {
      const message = reason instanceof ApiError ? reason.message : "Your booking request could not be sent. Try again."
      setError(message)
      toast.error(message, { id: toastId })
      setSaving(false)
    }
  }

  if (loading) return <div className="mx-auto max-w-5xl animate-pulse px-4 py-10"><div className="h-8 w-64 rounded bg-[#E7ECE6]" /><div className="mt-6 h-96 rounded-xl bg-white" /></div>
  if (error && !pkg) return <section className="mx-auto max-w-3xl px-4 py-12"><h2 className="text-xl font-semibold text-[#10233A]">This package is unavailable</h2><p className="mt-2 text-sm text-[#6B7A89]">{error}</p><Link className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#2B8A61] px-5 text-sm font-semibold text-white" href="/dashboard/customer/packages">Explore packages</Link></section>
  if (!pkg) return null

  const guests = Number(guestCount) || 0
  const estimate = pkg.pricePerPerson * guests
  return <div className="mx-auto max-w-5xl space-y-6">
    <header><Link className="text-sm font-semibold text-[#247A54] hover:underline" href={`/packages/${pkg.id}`}>← Back to package</Link><p className="mt-4 text-sm font-medium text-[#247A54]">Booking request</p><h2 className="mt-1 text-2xl font-semibold tracking-[-.03em] text-[#10233A] sm:text-3xl">Plan your event</h2><p className="mt-2 text-sm text-[#6B7A89]">The manager will review your request before confirming the event.</p></header>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <form className="space-y-5 rounded-xl border border-[#D9E0D8] bg-white p-5 sm:p-7" onSubmit={submit}>
        {error && <p className="rounded-lg border border-[#E8B8B3] bg-[#FFF7F5] p-3 text-sm text-[#8D2B22]" role="alert">{error}</p>}
        <div className="grid gap-5 sm:grid-cols-2"><label className="space-y-1.5 text-sm font-medium text-[#10233A]">Event date<input className="min-h-11 w-full rounded-lg border border-[#D9E0D8] px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-[#2B8A61]" onChange={(event) => setEventDate(event.target.value)} required type="date" value={eventDate} /></label><label className="space-y-1.5 text-sm font-medium text-[#10233A]">Number of guests<input className="min-h-11 w-full rounded-lg border border-[#D9E0D8] px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-[#2B8A61]" min={pkg.minimumGuests} onChange={(event) => setGuestCount(event.target.value)} required type="number" value={guestCount} /><span className="block text-xs font-normal text-[#6B7A89]">Minimum {pkg.minimumGuests} guests.</span></label></div>
        <label className="block space-y-1.5 text-sm font-medium text-[#10233A]">Event location<input className="min-h-11 w-full rounded-lg border border-[#D9E0D8] px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-[#2B8A61]" maxLength={500} onChange={(event) => setLocation(event.target.value)} placeholder="Venue and address" required value={location} /></label>
        <div className="grid gap-5 sm:grid-cols-2"><label className="space-y-1.5 text-sm font-medium text-[#10233A]">Event type <span className="font-normal text-[#6B7A89]">(optional)</span><input className="min-h-11 w-full rounded-lg border border-[#D9E0D8] px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-[#2B8A61]" maxLength={80} onChange={(event) => setEventType(event.target.value)} placeholder="Wedding, birthday, meeting…" value={eventType} /></label><label className="space-y-1.5 text-sm font-medium text-[#10233A]">Contact details <span className="font-normal text-[#6B7A89]">(optional)</span><input className="min-h-11 w-full rounded-lg border border-[#D9E0D8] px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-[#2B8A61]" maxLength={160} onChange={(event) => setContact(event.target.value)} placeholder="Phone number or contact person" value={contact} /></label></div>
        <label className="block space-y-1.5 text-sm font-medium text-[#10233A]">Special instructions <span className="font-normal text-[#6B7A89]">(optional)</span><textarea className="min-h-28 w-full rounded-lg border border-[#D9E0D8] px-3 py-2.5 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-[#2B8A61]" maxLength={2000} onChange={(event) => setInstructions(event.target.value)} placeholder="Dietary needs or helpful details for the catering manager." value={instructions} /></label>
        <button className="min-h-12 w-full rounded-full bg-[#2B8A61] px-6 text-sm font-semibold text-white hover:bg-[#247A54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto" disabled={saving} type="submit">{saving ? "Sending request…" : "Send booking request"}</button>
      </form>
      <aside className="overflow-hidden rounded-xl border border-[#D9E0D8] bg-white shadow-sm lg:sticky lg:top-24"><div className="relative aspect-[1.65] bg-[#EEF4EE]">{pkg.images[0] && <Image alt={pkg.name} className="object-cover" fill sizes="320px" src={pkg.images[0]} unoptimized />}</div><div className="p-5"><p className="text-xs font-semibold text-[#247A54]">{pkg.categoryName}</p><h3 className="mt-1 text-lg font-semibold text-[#10233A]">{pkg.name}</h3><p className="mt-2 text-sm text-[#6B7A89]">{money(pkg.pricePerPerson)} per person · minimum {pkg.minimumGuests} guests</p><div className="mt-5 border-t border-[#E8ECE7] pt-4"><div className="flex justify-between gap-3 text-sm"><span className="text-[#6B7A89]">Package price</span><span className="font-medium text-[#10233A]">{money(pkg.pricePerPerson)} × {guests}</span></div><div className="mt-3 flex justify-between gap-3"><span className="font-semibold text-[#10233A]">Estimated total</span><span className="font-bold text-[#061B31]">{money(estimate)}</span></div><p className="mt-3 text-xs leading-5 text-[#6B7A89]">Final total is calculated and saved by CaterPro from the current package price and guest count.</p></div></div></aside>
    </div>
  </div>
}
