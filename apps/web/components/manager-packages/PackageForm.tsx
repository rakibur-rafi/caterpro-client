"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { getAdminPackage, getCategories, getManagerPackage, type MenuItem } from "@/lib/api/packages"
import { createPackage, updateAdminPackage, updatePackage } from "@/lib/actions/packages"
import { uploadImage } from "@/lib/uploads"

const foodCategories = ["Main Course", "Appetizer", "Dessert", "Beverage", "Side Dish", "Other"]
type Category = { id: string; name: string }
type DraftMenu = MenuItem & { key: string; expanded?: boolean }
const blankMenu = (): DraftMenu => ({ key: crypto.randomUUID(), name: "", description: "", foodCategory: "Main Course", expanded: true })
const inputClass = "min-h-11 rounded-lg border-[#D9E0D8] bg-white text-[#10233A] shadow-none focus-visible:ring-[#2B8A61]"
const textareaClass = "min-h-24 w-full resize-y rounded-lg border border-[#D9E0D8] bg-white px-3.5 py-2.5 text-sm leading-5 text-[#10233A] shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-[#6B7A89] hover:border-[#AAB8AE] focus-visible:border-[#2B8A61] focus-visible:ring-3 focus-visible:ring-[#2B8A61]/15"

function SectionHeading({ number, title, description }: { number: string; title: string; description: string }) {
  return <div className="flex gap-3.5"><span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#DFF3E5] text-xs font-bold text-[#247A54]">{number}</span><div><h2 className="text-lg font-semibold tracking-[-0.02em] text-[#10233A]">{title}</h2><p className="mt-1 text-sm leading-5 text-[#6B7A89]">{description}</p></div></div>
}

export function PackageForm({ packageId, role = "manager" }: { packageId?: string; role?: "manager" | "admin" }) {
  const packageListHref = role === "admin" ? "/dashboard/admin/packages" : "/dashboard/manager/packages"
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(Boolean(packageId))
  const [loadError, setLoadError] = useState(false)
  const [saving, setSaving] = useState(false)
  const [imageBusy, setImageBusy] = useState(false)
  const [menuImageBusy, setMenuImageBusy] = useState<string[]>([])
  const [form, setForm] = useState({ name: "", description: "", categoryName: "", imageUrl: "", price: "", minimumGuests: "", additionalInfo: "" })
  const [menu, setMenu] = useState<DraftMenu[]>([])
  const [fieldError, setFieldError] = useState("")
  const packageImageRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let current = true
    async function load() {
      try {
        const rows = await getCategories()
        if (current) setCategories(rows)
        if (packageId) {
          const item = role === "admin" ? await getAdminPackage(packageId) : await getManagerPackage(packageId)
          if (current) {
            setForm({ name: item.name, description: item.description, categoryName: item.categoryName, imageUrl: item.images[0] ?? "", price: String(item.pricePerPerson), minimumGuests: String(item.minimumGuests), additionalInfo: item.additionalInfo ?? "" })
            setMenu(item.menuItems.map(row => ({ ...row, key: row.id ?? crypto.randomUUID(), expanded: false })))
          }
        }
      } catch {
        if (current) { setLoadError(true); toast.error(packageId ? "Package details could not be loaded." : "Catering categories could not be loaded. Try again.") }
      } finally { if (current) setLoading(false) }
    }
    void load()
    return () => { current = false }
  }, [packageId, role])

  async function chooseImage(file?: File) {
    if (!file) return
    setImageBusy(true)
    const toastId = toast.loading("Uploading package image…")
    try { const imageUrl = await uploadImage(file); setForm(value => ({ ...value, imageUrl })); toast.success("Package image uploaded.", { id: toastId }) }
    catch (error) { toast.error(error instanceof Error ? error.message : "The image could not be uploaded. Try again.", { id: toastId }) }
    finally { setImageBusy(false); if (packageImageRef.current) packageImageRef.current.value = "" }
  }

  async function chooseMenuImage(key: string, file?: File) {
    if (!file) return
    setMenuImageBusy(rows => [...rows, key])
    const toastId = toast.loading("Uploading menu image…")
    try { const imageUrl = await uploadImage(file); setMenu(rows => rows.map(item => item.key === key ? { ...item, imageUrl } : item)); toast.success("Menu image uploaded.", { id: toastId }) }
    catch (error) { toast.error(error instanceof Error ? error.message : "The image could not be uploaded. Try again.", { id: toastId }) }
    finally { setMenuImageBusy(rows => rows.filter(value => value !== key)) }
  }

  function changeMenu(key: string, updates: Partial<DraftMenu>) {
    setMenu(rows => rows.map(item => item.key === key ? { ...item, ...updates } : item))
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFieldError("")
    if (!form.name.trim()) { setFieldError("Add a name for your package."); document.getElementById("package-name")?.focus(); return }
    if (!form.description.trim()) { setFieldError("Add a description customers can use to understand this package."); document.getElementById("package-description")?.focus(); return }
    if (!form.categoryName) { setFieldError("Choose a catering category."); document.getElementById("package-category")?.focus(); return }
    if (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0) { setFieldError("Enter a price greater than ৳0."); document.getElementById("package-price")?.focus(); return }
    if (!Number.isInteger(Number(form.minimumGuests)) || Number(form.minimumGuests) < 1) { setFieldError("Enter a minimum guest count of at least 1."); document.getElementById("package-minimum")?.focus(); return }
    if (menu.some(item => !item.name.trim())) { setFieldError("Add a name to each menu item or remove the blank item."); return }
    if (imageBusy || menuImageBusy.length) { setFieldError("Wait for all image uploads to finish before saving."); return }
    setSaving(true)
    const toastId = toast.loading(packageId ? "Saving package…" : "Creating package…")
    try {
      const input = { name: form.name.trim(), description: form.description.trim(), categoryName: form.categoryName, imageUrl: form.imageUrl, pricePerPerson: Number(form.price), minimumGuests: Number(form.minimumGuests), additionalInfo: form.additionalInfo.trim() || undefined, menuItems: menu.map(({ key: _key, expanded: _expanded, ...item }) => item) }
      const row = packageId ? role === "admin" ? await updateAdminPackage(packageId, input) : await updatePackage(packageId, input) : await createPackage(input)
      toast.success(packageId ? "Package changes saved." : "Package saved as unpublished.", { id: toastId })
      window.location.assign(role === "admin" ? "/dashboard/admin/packages" : `/dashboard/manager/packages`)
    } catch (error) { toast.error(error instanceof Error ? error.message : "The package could not be saved.", { id: toastId }); setSaving(false) }
  }

  if (loading) return <div aria-live="polite" className="mx-auto max-w-6xl"><div className="h-7 w-32 animate-pulse rounded bg-[#E8EDE7]" /><div className="mt-5 h-12 w-72 animate-pulse rounded bg-[#E8EDE7]" /><div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]"><div className="h-[32rem] animate-pulse rounded-xl border border-[#D9E0D8] bg-white" /><div className="h-60 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" /></div></div>
  const selectedCategory = categories.find(category => category.name === form.categoryName)
  const inputDescription = form.description.trim() || "A clear description helps customers understand what makes your catering package right for their event."
  const displayedPrice = Number(form.price) > 0 ? new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 2 }).format(Number(form.price)) : "৳—"

  return <div className="mx-auto max-w-6xl pb-20 sm:pb-6">
    <div className="mb-6"><Link className="inline-flex min-h-9 items-center gap-2 rounded-md text-sm font-medium text-[#247A54] hover:text-[#185C3F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61]" href={packageListHref}><span aria-hidden="true">←</span> All packages</Link></div>
    <header className="mb-7 flex flex-col gap-4 border-b border-[#D9E0D8] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-medium text-[#247A54]">{role === "admin" ? "Administrator workspace / packages" : "Manager workspace / packages"}</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em] text-[#10233A] sm:text-[2.1rem]">{packageId ? role === "admin" ? "Edit package" : "Edit your package" : "Create a catering package"}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[#6B7A89]">Set the per-person price, explain what guests can expect, and build the included menu.</p></div>
      <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#D9E0D8] bg-white px-3 py-1.5 text-xs font-semibold text-[#526174]"><span aria-hidden="true" className="size-2 rounded-full bg-[#9AA7A0]" /> Unpublished until admin approval</span>
    </header>

    {loadError && <section className="mb-6 rounded-xl border border-[#E2B5A9] bg-[#FFF8F6] p-4 text-sm text-[#7D3021]" role="alert"><h2 className="font-semibold">{packageId ? "Package details unavailable" : "Categories could not be loaded"}</h2><p className="mt-1">{packageId ? "Return to your package list and try opening this package again." : "Refresh this page to load the active catering categories."}</p></section>}

    <form className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]" id="package-editor" onSubmit={save}>
      <div className="min-w-0 space-y-5">
        <section className="rounded-xl border border-[#D9E0D8] bg-white p-4 shadow-[0_2px_5px_rgba(6,27,49,0.04)] sm:p-6">
          <SectionHeading number="1" title="Package details" description="The main information customers see when comparing your offer." />
          <div className="mt-6 grid gap-x-5 gap-y-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="package-name">Package name <span className="text-red-700">*</span></Label><Input autoComplete="off" className={inputClass} id="package-name" maxLength={120} onChange={event => setForm(value => ({ ...value, name: event.target.value }))} placeholder="e.g. Bengali wedding feast" required value={form.name} /><p className="text-xs text-[#6B7A89]">Use a name guests can recognize at a glance.</p></div>
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="package-description">Package description <span className="text-red-700">*</span></Label><textarea className={`${textareaClass} min-h-28`} id="package-description" maxLength={3000} onChange={event => setForm(value => ({ ...value, description: event.target.value }))} placeholder="Describe the food, service, or occasions this package suits." required value={form.description} /><div className="flex justify-between gap-3 text-xs text-[#6B7A89]"><span>Keep it clear and useful for event planners.</span><span>{form.description.length}/3000</span></div></div>
            <div className="space-y-2"><Label htmlFor="package-category">Catering category <span className="text-red-700">*</span></Label><Select onValueChange={value => setForm(current => ({ ...current, categoryName: value ?? "" }))} value={form.categoryName || null}><SelectTrigger aria-label="Catering category" id="package-category"><SelectValue placeholder="Choose a category" /></SelectTrigger><SelectContent>{categories.map(category => <SelectItem key={category.id} value={category.name}>{category.name}</SelectItem>)}</SelectContent></Select>{categories.length === 0 && !loadError && <p className="text-xs text-[#6B7A89]">No active categories are available. Ask an administrator to add one.</p>}</div>
            <div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label htmlFor="package-price">Price per person <span className="text-red-700">*</span></Label><div className="relative"><span aria-hidden="true" className="absolute inset-y-0 left-3 flex items-center text-sm text-[#6B7A89]">৳</span><Input className={`${inputClass} pl-8`} id="package-price" inputMode="decimal" min="0.01" onChange={event => setForm(value => ({ ...value, price: event.target.value }))} placeholder="0.00" required step="0.01" type="number" value={form.price} /></div><p className="text-xs text-[#6B7A89]">BDT for one guest.</p></div><div className="space-y-2"><Label htmlFor="package-minimum">Minimum guests <span className="text-red-700">*</span></Label><Input className={inputClass} id="package-minimum" inputMode="numeric" min="1" onChange={event => setForm(value => ({ ...value, minimumGuests: event.target.value }))} placeholder="e.g. 25" required step="1" type="number" value={form.minimumGuests} /><p className="text-xs text-[#6B7A89]">Smallest event size.</p></div></div>
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="additional-info">Additional information <span className="font-normal text-[#6B7A89]">(optional)</span></Label><textarea className={`${textareaClass} min-h-20`} id="additional-info" maxLength={2000} onChange={event => setForm(value => ({ ...value, additionalInfo: event.target.value }))} placeholder="Service details, dietary notes, or other useful information." value={form.additionalInfo} /></div>
          </div>
        </section>

        <section className="rounded-xl border border-[#D9E0D8] bg-white p-4 shadow-[0_2px_5px_rgba(6,27,49,0.04)] sm:p-6">
          <SectionHeading number="2" title="Package image" description="Choose the photo that represents this catering offer." />
          <input accept="image/jpeg,image/png,image/webp" className="sr-only" id="package-image" onChange={(event: ChangeEvent<HTMLInputElement>) => void chooseImage(event.target.files?.[0])} ref={packageImageRef} type="file" />
          <div className="mt-5 overflow-hidden rounded-xl border border-dashed border-[#B9C9BC] bg-[#F8F9F5]">
            {form.imageUrl ? <div className="relative aspect-[16/7] bg-[#EEF4EE]"><Image alt="Package photo preview" className="object-cover" fill sizes="(max-width: 1024px) 100vw, 700px" src={form.imageUrl} unoptimized /><div className="absolute right-3 bottom-3 flex gap-2"><Button className="min-h-10 rounded-lg bg-white text-[#10233A] shadow-sm hover:bg-[#F8F9F5]" disabled={imageBusy} onClick={() => packageImageRef.current?.click()} type="button" variant="outline">{imageBusy ? "Uploading…" : "Replace photo"}</Button><Button className="min-h-10 rounded-lg bg-white text-red-700 shadow-sm hover:bg-red-50" disabled={imageBusy} onClick={() => setForm(value => ({ ...value, imageUrl: "" }))} type="button" variant="outline">Remove</Button></div></div> : <button className="flex min-h-44 w-full flex-col items-center justify-center px-5 py-7 text-center transition-colors hover:bg-[#F0F3EE] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#2B8A61]" disabled={imageBusy} onClick={() => packageImageRef.current?.click()} type="button"><span aria-hidden="true" className="mb-3 flex size-11 items-center justify-center rounded-full bg-[#DFF3E5] text-xl text-[#247A54]">↑</span><span className="text-sm font-semibold text-[#10233A]">{imageBusy ? "Uploading your photo…" : "Add a package photo"}</span><span className="mt-1 text-xs text-[#6B7A89]">JPG, PNG, or WebP up to 5 MB</span></button>}
          </div>
        </section>

        <section className="rounded-xl border border-[#D9E0D8] bg-white p-4 shadow-[0_2px_5px_rgba(6,27,49,0.04)] sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><SectionHeading number="3" title="Included menu" description="Add the food items guests receive with this package." /><span className="w-fit rounded-full bg-[#F0F3EE] px-3 py-1.5 text-xs font-medium text-[#526174]">{menu.length} {menu.length === 1 ? "item" : "items"}</span></div>
          {menu.length === 0 ? <div className="mt-5 rounded-xl border border-dashed border-[#C8D4CA] bg-[#F8F9F5] px-5 py-8 text-center"><p className="text-sm font-medium text-[#10233A]">Your menu is empty</p><p className="mx-auto mt-1 max-w-sm text-sm leading-5 text-[#6B7A89]">Add dishes and group them by food category. Menu items stay with this package.</p></div> : <div className="mt-5 space-y-3">{menu.map((item, index) => <MenuItemEditor key={item.key} item={item} index={index} busy={menuImageBusy.includes(item.key)} onChange={updates => changeMenu(item.key, updates)} onRemove={() => setMenu(rows => rows.filter(row => row.key !== item.key))} onSelectImage={file => void chooseMenuImage(item.key, file)} />)}</div>}
          <Button className="mt-4 min-h-11 w-full rounded-lg border-[#B9C9BC] sm:w-auto" onClick={() => setMenu(rows => [...rows, blankMenu()])} type="button" variant="outline"><span aria-hidden="true" className="mr-1 text-lg leading-none">+</span> Add menu item</Button>
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24">
        <section aria-label="Package preview" className="overflow-hidden rounded-xl border border-[#D9E0D8] bg-white shadow-[0_2px_5px_rgba(6,27,49,0.04)]">
          <div className="border-b border-[#D9E0D8] px-4 py-3"><h2 className="text-sm font-semibold text-[#10233A]">Customer preview</h2><p className="mt-0.5 text-xs text-[#6B7A89]">A quick look at your listing</p></div>
          <div className="p-3"><div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-[#EEF4EE]">{form.imageUrl ? <Image alt="" className="object-cover" fill sizes="280px" src={form.imageUrl} unoptimized /> : <div className="flex h-full items-center justify-center text-xs text-[#6B7A89]">Package photo preview</div>}</div><div className="px-1 pt-3"><p className="text-xs font-medium text-[#247A54]">{selectedCategory?.name ?? "Catering package"}</p><h3 className="mt-1 line-clamp-2 text-base font-semibold leading-5 text-[#10233A]">{form.name.trim() || "Your package name"}</h3><p className="mt-1 line-clamp-3 text-xs leading-5 text-[#6B7A89]">{inputDescription}</p><div className="mt-3 flex items-end justify-between border-t border-[#E7EBE6] pt-3"><span className="text-xs text-[#6B7A89]">Minimum {form.minimumGuests || "—"} guests</span><span className="text-right text-sm font-semibold text-[#10233A]">{displayedPrice}<span className="block text-[10px] font-normal text-[#6B7A89]">per person</span></span></div></div></div>
        </section>
        <section className="rounded-xl border border-[#D9E0D8] bg-[#EEF4EE] p-4"><h2 className="text-sm font-semibold text-[#10233A]">Before you save</h2><ul className="mt-3 space-y-2.5 text-xs text-[#526174]"><ChecklistItem done={Boolean(form.name.trim())} text="Name your package" /><ChecklistItem done={Boolean(form.description.trim())} text="Describe the offer" /><ChecklistItem done={Boolean(form.categoryName)} text="Choose a category" /><ChecklistItem done={Number(form.price) > 0 && Number(form.minimumGuests) > 0} text="Set price and guest minimum" /></ul></section>
        {fieldError && <p className="rounded-lg border border-[#E2B5A9] bg-[#FFF8F6] p-3 text-sm leading-5 text-[#7D3021]" role="alert">{fieldError}</p>}
        <div className="hidden flex-col gap-2 rounded-xl border border-[#D9E0D8] bg-white p-3 lg:flex"><Button className="min-h-11 rounded-lg bg-[#2B8A61] text-white hover:bg-[#247A54]" disabled={saving || imageBusy || menuImageBusy.length > 0 || categories.length === 0 || loadError} type="submit">{saving ? "Saving package…" : packageId ? "Save changes" : "Save as unpublished"}</Button><Link className="inline-flex min-h-10 items-center justify-center rounded-lg px-3 text-sm font-medium text-[#526174] hover:bg-[#F0F3EE]" href={packageListHref}>Cancel</Link><p className="px-1 text-center text-[11px] leading-4 text-[#6B7A89]">{role === "admin" ? "Status can be changed from the package list." : "An admin can publish it after review."}</p></div>
      </aside>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#D9E0D8] bg-white/95 p-3 backdrop-blur lg:hidden"><div className="mx-auto flex max-w-6xl gap-3"><Link className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg border border-[#D9E0D8] text-sm font-medium text-[#10233A]" href={packageListHref}>Cancel</Link><Button className="min-h-11 flex-[1.5] rounded-lg bg-[#2B8A61] text-white hover:bg-[#247A54]" disabled={saving || imageBusy || menuImageBusy.length > 0 || categories.length === 0 || loadError} form="package-editor" type="submit">{saving ? "Saving…" : packageId ? "Save changes" : "Save as unpublished"}</Button></div></div>
    </form>
  </div>
}

function ChecklistItem({ done, text }: { done: boolean; text: string }) {
  return <li className="flex items-center gap-2"><span aria-hidden="true" className={`flex size-4 items-center justify-center rounded-full text-[10px] ${done ? "bg-[#2B8A61] text-white" : "border border-[#AAB8AE] text-transparent"}`}>{done ? "✓" : "•"}</span><span className={done ? "text-[#247A54]" : ""}>{text}</span></li>
}

function MenuItemEditor({ item, index, busy, onChange, onRemove, onSelectImage }: { item: DraftMenu; index: number; busy: boolean; onChange: (updates: Partial<DraftMenu>) => void; onRemove: () => void; onSelectImage: (file?: File) => void }) {
  const imageRef = useRef<HTMLInputElement>(null)
  return <details className="group/menu rounded-xl border border-[#D9E0D8] bg-[#FBFCFA] open:bg-white" onToggle={event => onChange({ expanded: event.currentTarget.open })} open={Boolean(item.expanded)}><summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61] [&::-webkit-details-marker]:hidden"><span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4EE] text-sm font-semibold text-[#247A54]">{index + 1}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-[#10233A]">{item.name.trim() || "New menu item"}</span><span className="mt-0.5 block text-xs text-[#6B7A89]">{item.foodCategory}{item.description?.trim() ? ` · ${item.description.trim()}` : ""}</span></span><span aria-hidden="true" className="text-[#6B7A89] transition-transform group-open/menu:rotate-180">⌄</span></summary><div className="border-t border-[#E7EBE6] p-4 sm:p-5"><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor={`menu-name-${item.key}`}>Item name <span className="text-red-700">*</span></Label><Input className={inputClass} id={`menu-name-${item.key}`} maxLength={100} onChange={event => onChange({ name: event.target.value })} placeholder="e.g. Chicken roast" required value={item.name} /></div><div className="space-y-2"><Label htmlFor={`menu-category-${item.key}`}>Food category</Label><Select onValueChange={value => { if (value) onChange({ foodCategory: value }) }} value={item.foodCategory}><SelectTrigger aria-label={`Food category for menu item ${index + 1}`} id={`menu-category-${item.key}`}><SelectValue /></SelectTrigger><SelectContent>{foodCategories.map(category => <SelectItem key={category} value={category}>{category}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2 sm:col-span-2"><Label htmlFor={`menu-description-${item.key}`}>Short description <span className="font-normal text-[#6B7A89]">(optional)</span></Label><Input className={inputClass} id={`menu-description-${item.key}`} maxLength={300} onChange={event => onChange({ description: event.target.value })} placeholder="What should guests know about this dish?" value={item.description ?? ""} /></div><div className="sm:col-span-2"><Label htmlFor={`menu-image-${item.key}`}>Item image <span className="font-normal text-[#6B7A89]">(optional)</span></Label><input accept="image/jpeg,image/png,image/webp" className="sr-only" id={`menu-image-${item.key}`} onChange={event => { onSelectImage(event.target.files?.[0]); event.target.value = "" }} ref={imageRef} type="file" /><div className="mt-2 flex flex-wrap items-center gap-3">{item.imageUrl && <div className="relative size-16 overflow-hidden rounded-lg border border-[#D9E0D8] bg-white"><Image alt={`${item.name || "Menu item"} image preview`} className="object-cover" fill sizes="64px" src={item.imageUrl} unoptimized /></div>}<Button className="min-h-10 rounded-lg" disabled={busy} onClick={() => imageRef.current?.click()} type="button" variant="outline">{busy ? "Uploading…" : item.imageUrl ? "Replace image" : "Add image"}</Button>{item.imageUrl && <Button className="min-h-10 rounded-lg text-red-700" disabled={busy} onClick={() => onChange({ imageUrl: undefined })} type="button" variant="ghost">Remove image</Button>}</div></div></div><div className="mt-4 flex justify-end"><Button className="min-h-10 rounded-lg text-red-700 hover:bg-red-50" onClick={onRemove} type="button" variant="ghost">Remove menu item</Button></div></div></details>
}
