"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { toast } from "sonner"

import { getMyProfile, type Profile } from "@/lib/api/profile"
import { ApiError } from "@/lib/api/http"
import { updateMyProfile } from "@/lib/actions/profile"
import { uploadImage } from "@/lib/uploads/imgbb"

const roleNames: Record<Profile["role"], string> = { customer: "Customer", manager: "Catering manager", admin: "Administrator" }

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "CP"
}

export function ProfilePage() {
  const router = useRouter()
  const fileInput = useRef<HTMLInputElement>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [image, setImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError("")
    getMyProfile().then((result) => {
      if (!active) return
      setProfile(result)
      setName(result.name)
      setPhone(result.phone)
      setAddress(result.address)
      setImage(result.image)
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof ApiError ? reason.message : "Your profile could not be loaded.")
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [retry])

  async function chooseImage(file?: File) {
    if (!file) return
    const toastId = toast.loading("Uploading profile photo…")
    setUploading(true)
    try {
      const imageUrl = await uploadImage(file)
      setImage(imageUrl)
      toast.success("Profile photo uploaded", { id: toastId })
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : "The profile photo could not be uploaded.", { id: toastId })
      if (fileInput.current) fileInput.current.value = ""
    } finally {
      setUploading(false)
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!profile || uploading) return
    setSaving(true)
    const toastId = toast.loading("Saving profile…")
    try {
      const updated = await updateMyProfile({ name: name.trim(), phone: phone.trim(), address: address.trim(), image })
      setProfile(updated)
      setName(updated.name)
      setPhone(updated.phone)
      setAddress(updated.address)
      setImage(updated.image)
      toast.success("Profile saved", { id: toastId })
      router.refresh()
    } catch (reason) {
      toast.error(reason instanceof ApiError ? reason.message : "Your profile could not be saved. Try again.", { id: toastId })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="space-y-4" aria-label="Loading profile"><div className="h-32 animate-pulse rounded-2xl bg-[#E8ECE7]" /><div className="h-72 animate-pulse rounded-2xl bg-white" /></div>
  if (error || !profile) return <section className="rounded-2xl border border-[#E8B8B3] bg-white p-5 sm:p-7" role="alert"><h2 className="text-xl font-semibold text-[#10233A]">Profile could not load</h2><p className="mt-2 max-w-xl text-sm leading-6 text-[#6B7A89]">{error || "Your profile is unavailable right now."}</p><button className="mt-5 min-h-11 rounded-full bg-[#247A54] px-5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10233A]" onClick={() => setRetry((value) => value + 1)} type="button">Try again</button></section>

  return <div className="mx-auto max-w-4xl space-y-6">
    <header className="flex flex-col gap-4 border-b border-[#D9E0D8] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div><h1 className="text-3xl font-semibold tracking-[-0.035em] text-[#10233A]">Your profile</h1><p className="mt-2 max-w-xl text-sm leading-6 text-[#6B7A89]">Keep your contact details current so CaterPro can reach you about your account and events.</p></div>
      <span className="w-fit rounded-full bg-[#EAF3EC] px-3 py-1.5 text-xs font-semibold text-[#247A54]">{roleNames[profile.role]}</span>
    </header>

    <form className="space-y-5" onSubmit={save}>
      <section className="flex flex-col gap-5 rounded-2xl border border-[#D9E0D8] bg-white p-5 sm:flex-row sm:items-center sm:p-7" aria-labelledby="profile-photo-heading">
        <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#DFF3E5] text-xl font-semibold text-[#247A54] ring-4 ring-[#F1F5F0]">
          {image ? <Image alt="Profile photo" className="object-cover" fill sizes="80px" src={image} unoptimized /> : <span aria-hidden="true">{initials(name)}</span>}
        </div>
        <div className="min-w-0 flex-1"><h2 className="font-semibold text-[#10233A]" id="profile-photo-heading">Profile photo</h2><p className="mt-1 text-sm leading-6 text-[#6B7A89]">Use a clear JPG, PNG, or WebP image up to 5 MB.</p><div className="mt-3 flex flex-wrap gap-2"><button className="min-h-10 rounded-full border border-[#B7C9B9] px-4 text-sm font-semibold text-[#247A54] hover:bg-[#F4F8F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#247A54] disabled:opacity-60" disabled={uploading || saving} onClick={() => fileInput.current?.click()} type="button">{uploading ? "Uploading…" : image ? "Replace photo" : "Add photo"}</button>{image && <button className="min-h-10 rounded-full px-3 text-sm font-medium text-[#6B7A89] hover:bg-[#F4F6F3] focus-visible:outline-2 focus-visible:outline-[#247A54]" disabled={uploading || saving} onClick={() => { setImage(null); if (fileInput.current) fileInput.current.value = "" }} type="button">Remove</button>}</div><input accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => { void chooseImage(event.currentTarget.files?.[0]) }} ref={fileInput} type="file" /></div>
        <div className="border-t border-[#E8ECE7] pt-4 text-xs leading-5 text-[#6B7A89] sm:max-w-48 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">Your photo is hosted securely and attached to your CaterPro profile.</div>
      </section>

      <section className="rounded-2xl border border-[#D9E0D8] bg-white p-5 sm:p-7" aria-labelledby="contact-details-heading">
        <h2 className="text-lg font-semibold text-[#10233A]" id="contact-details-heading">Contact details</h2><p className="mt-1 text-sm text-[#6B7A89]">Your email address is used to sign in and cannot be changed here.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-medium text-[#10233A]" htmlFor="profile-name">Full name<input autoComplete="name" className="mt-2 min-h-11 w-full rounded-lg border border-[#C9D2C9] bg-white px-3 text-sm text-[#10233A] outline-none transition focus:border-[#247A54] focus:ring-2 focus:ring-[#247A54]/15" id="profile-name" maxLength={100} onChange={(event) => setName(event.target.value)} required value={name} /></label>
          <label className="block text-sm font-medium text-[#10233A]" htmlFor="profile-email">Email address<input autoComplete="email" className="mt-2 min-h-11 w-full rounded-lg border border-[#D9E0D8] bg-[#F5F7F4] px-3 text-sm text-[#6B7A89]" id="profile-email" readOnly value={profile.email} /></label>
          <label className="block text-sm font-medium text-[#10233A]" htmlFor="profile-phone">Phone number<input autoComplete="tel" className="mt-2 min-h-11 w-full rounded-lg border border-[#C9D2C9] bg-white px-3 text-sm text-[#10233A] outline-none transition focus:border-[#247A54] focus:ring-2 focus:ring-[#247A54]/15" id="profile-phone" maxLength={30} onChange={(event) => setPhone(event.target.value)} placeholder="Add a phone number" type="tel" value={phone} /></label>
          <label className="block text-sm font-medium text-[#10233A] sm:col-span-2" htmlFor="profile-address">Address<textarea autoComplete="street-address" className="mt-2 min-h-24 w-full resize-y rounded-lg border border-[#C9D2C9] bg-white px-3 py-2.5 text-sm leading-6 text-[#10233A] outline-none transition focus:border-[#247A54] focus:ring-2 focus:ring-[#247A54]/15" id="profile-address" maxLength={300} onChange={(event) => setAddress(event.target.value)} placeholder="Add your address" value={address} /></label>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#E8ECE7] pt-5 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs leading-5 text-[#6B7A89]">Phone and address are optional. You can update them any time.</p><button className="min-h-11 rounded-full bg-[#247A54] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1F6848] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10233A] disabled:cursor-not-allowed disabled:opacity-60" disabled={saving || uploading} type="submit">{saving ? "Saving…" : "Save changes"}</button></div>
      </section>
    </form>
  </div>
}
