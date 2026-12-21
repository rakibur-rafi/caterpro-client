"use client"

import Image from "next/image"
import { useCallback, useEffect, useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { createCategory, deleteCategory, updateCategory } from "@/lib/actions/categories"
import { getAdminCategories, type Category, type CategoryInput } from "@/lib/api/categories"
import { uploadImage, validateImageFile } from "@/lib/uploads"

type FormValues = { name: string; slug: string; description: string; imageUrl: string; active: boolean }
const blankForm: FormValues = { name: "", slug: "", description: "", imageUrl: "", active: true }

function makeSlug(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

export function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<string | null>(null)
  const [values, setValues] = useState<FormValues>(blankForm)
  const [busy, setBusy] = useState(false)
  const [slugTouched, setSlugTouched] = useState(false)
  const [imageBusy, setImageBusy] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)

  const loadCategories = useCallback(async () => {
    setLoading(true)
    setLoadError(false)
    try {
      setCategories(await getAdminCategories())
    } catch {
      setLoadError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void loadCategories() }, [loadCategories])
  useEffect(() => () => { if (imagePreview?.startsWith("blob:")) URL.revokeObjectURL(imagePreview) }, [imagePreview])

  function startCreate() {
    setEditing(null)
    setValues(blankForm)
    setSlugTouched(false)
    setImagePreview(null)
    setFormOpen(true)
  }

  function startEdit(category: Category) {
    setEditing(category.id)
    setValues({ name: category.name, slug: category.slug, description: category.description ?? "", imageUrl: category.imageUrl ?? "", active: category.active })
    setSlugTouched(true)
    setImagePreview(category.imageUrl ?? null)
    setFormOpen(true)
    setDeleteTarget(null)
  }

  function closeForm() {
    setFormOpen(false)
    setImagePreview(null)
  }

  async function handleImage(file?: File) {
    if (!file) return
    const validation = validateImageFile(file)
    if (validation) { toast.error(validation); return }
    if (imagePreview?.startsWith("blob:")) URL.revokeObjectURL(imagePreview)
    setImagePreview(URL.createObjectURL(file))
    setImageBusy(true)
    const toastId = toast.loading("Uploading category image…")
    try {
      const imageUrl = await uploadImage(file)
      setValues((current) => ({ ...current, imageUrl }))
      setImagePreview(imageUrl)
      toast.success("Category image uploaded.", { id: toastId })
    } catch (error) {
      setValues((current) => ({ ...current, imageUrl: "" }))
      toast.error(error instanceof Error ? error.message : "The image could not be uploaded. Try again.", { id: toastId })
    } finally {
      setImageBusy(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = values.name.trim()
    const slug = values.slug.trim() || makeSlug(name)
    if (!name || !slug) { toast.error("Enter a category name and a valid slug."); return }
    if (imageBusy) { toast.error("Wait for the image upload to finish before saving."); return }
    const payload: CategoryInput = {
      name,
      slug,
      description: values.description.trim(),
      ...(values.imageUrl ? { imageUrl: values.imageUrl } : {}),
      ...(editing ? { active: values.active } : {}),
    }
    setBusy(true)
    const toastId = toast.loading(editing ? "Saving category…" : "Creating category…")
    try {
      if (editing) await updateCategory(editing, payload)
      else await createCategory(payload)
      toast.success(editing ? "Category updated." : "Category created.", { id: toastId })
      closeForm()
      await loadCategories()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The category could not be saved. Try again.", { id: toastId })
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(category: Category) {
    setBusy(true)
    try {
      const result = await deleteCategory(category.id)
      toast.success(result.deactivated ? "Category deactivated because packages use it." : "Category deleted.")
      setDeleteTarget(null)
      await loadCategories()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The category could not be deleted. Try again.")
    } finally {
      setBusy(false)
    }
  }

  return <div className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-medium text-[#247A54]">Marketplace setup</p><h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#10233A] sm:text-3xl">Categories</h2><p className="mt-2 max-w-xl text-sm leading-6 text-[#6B7A89]">Organize catering packages into clear, easy-to-browse groups.</p></div>
      {!formOpen && <Button className="min-h-11 rounded-lg bg-[#2B8A61] px-4 text-white hover:bg-[#247A54]" onClick={startCreate}>Add category</Button>}
    </div>

    {formOpen && <section aria-labelledby="category-form-title" className="rounded-xl border border-[#D9E0D8] bg-white p-4 shadow-[0_2px_5px_rgba(6,27,49,0.05)] sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3"><div><h3 className="text-lg font-semibold text-[#10233A]" id="category-form-title">{editing ? "Edit category" : "New category"}</h3><p className="mt-1 text-sm text-[#6B7A89]">A clear name and image help customers find suitable catering.</p></div><Button aria-label="Close category form" className="size-10 rounded-lg" onClick={closeForm} variant="ghost">×</Button></div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5"><Label htmlFor="category-name">Category name</Label><Input autoComplete="off" id="category-name" maxLength={80} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value, ...(!slugTouched ? { slug: makeSlug(event.target.value) } : {}) }))} placeholder="Wedding catering" required value={values.name} /></div>
          <div className="space-y-1.5"><Label htmlFor="category-slug">URL slug</Label><Input autoComplete="off" id="category-slug" maxLength={90} onChange={(event) => { setSlugTouched(true); setValues((current) => ({ ...current, slug: makeSlug(event.target.value) })) }} placeholder="wedding-catering" required value={values.slug} /><p className="text-xs text-[#6B7A89]">Lowercase letters, numbers, and hyphens.</p></div>
        </div>
        <div className="space-y-1.5"><Label htmlFor="category-description">Description <span className="font-normal text-[#6B7A89]">(optional)</span></Label><textarea className="min-h-24 w-full resize-y rounded-lg border border-[#D9E0D8] bg-white px-3.5 py-3 text-sm text-[#10233A] outline-none placeholder:text-[#6B7A89] focus-visible:border-[#2B8A61] focus-visible:ring-3 focus-visible:ring-[#2B8A61]/15" id="category-description" maxLength={500} onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))} placeholder="Describe the kind of catering customers can find here." value={values.description} /></div>
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,0.7fr)] sm:items-end">
          <div className="space-y-1.5"><Label htmlFor="category-image">Category image <span className="font-normal text-[#6B7A89]">(optional)</span></Label><Input accept="image/jpeg,image/png,image/webp" disabled={imageBusy || busy} id="category-image" onChange={(event) => { void handleImage(event.target.files?.[0]); event.currentTarget.value = "" }} type="file" /><p className="text-xs text-[#6B7A89]">JPG, PNG, or WebP up to 5 MB. Uploads securely through CaterPro.</p></div>
          {imagePreview && <div className="relative h-28 overflow-hidden rounded-lg border border-[#D9E0D8] bg-[#F0F3EE]">{imagePreview.startsWith("blob:") ? <img alt="Selected category preview" className="h-full w-full object-cover" src={imagePreview} /> : <Image alt="Category preview" className="object-cover" fill sizes="(max-width: 640px) 100vw, 300px" src={imagePreview} unoptimized />}</div>}
        </div>
        {editing && <label className="flex min-h-11 items-center gap-3 text-sm text-[#10233A]"><input checked={values.active} className="size-4 accent-[#2B8A61]" onChange={(event) => setValues((current) => ({ ...current, active: event.target.checked }))} type="checkbox" />Available to customers</label>}
        <div className="flex flex-col-reverse gap-2 border-t border-[#D9E0D8] pt-4 sm:flex-row sm:justify-end"><Button className="min-h-11 rounded-lg" disabled={busy || imageBusy} onClick={closeForm} type="button" variant="outline">Cancel</Button><Button className="min-h-11 rounded-lg bg-[#2B8A61] px-5 text-white hover:bg-[#247A54]" disabled={busy || imageBusy} type="submit">{busy ? "Saving…" : editing ? "Save changes" : "Create category"}</Button></div>
      </form>
    </section>}

    {loading ? <div aria-live="polite" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><div className="h-44 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" /><div className="hidden h-44 animate-pulse rounded-xl border border-[#D9E0D8] bg-white sm:block" /></div> : loadError ? <section className="rounded-xl border border-[#D9E0D8] bg-white px-5 py-12 text-center"><h3 className="font-semibold text-[#10233A]">Categories could not load</h3><p className="mt-2 text-sm text-[#6B7A89]">Check your connection and try again.</p><Button className="mt-5 rounded-lg" onClick={() => void loadCategories()} variant="outline">Try again</Button></section> : categories.length === 0 ? <section className="rounded-xl border border-dashed border-[#AAB8AE] bg-white px-5 py-12 text-center"><div aria-hidden="true" className="mx-auto flex size-11 items-center justify-center rounded-full bg-[#DFF3E5] text-lg text-[#247A54]">+</div><h3 className="mt-4 font-semibold text-[#10233A]">No categories yet</h3><p className="mt-2 text-sm text-[#6B7A89]">Create a category to start organizing catering packages.</p>{!formOpen && <Button className="mt-5 rounded-lg bg-[#2B8A61] text-white hover:bg-[#247A54]" onClick={startCreate}>Add the first category</Button>}</section> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {categories.map((category) => <article className="group overflow-hidden rounded-xl border border-[#D9E0D8] bg-white transition-[transform,box-shadow,border-color] duration-250 ease-out hover:-translate-y-0.5 hover:border-[#AAB8AE] hover:shadow-[0_8px_18px_rgba(6,27,49,0.08)] motion-reduce:transition-none" key={category.id}>
        {category.imageUrl ? <div className="relative h-36 overflow-hidden bg-[#F0F3EE]"> <Image alt="" className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none" fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" src={category.imageUrl} unoptimized /></div> : <div aria-hidden="true" className="flex h-24 items-center justify-center bg-[#EEF4EE]"><span className="text-sm font-medium text-[#247A54]">CaterPro category</span></div>}
        <div className="p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate font-semibold text-[#10233A]">{category.name}</h3><p className="mt-1 truncate text-xs text-[#6B7A89]">/{category.slug}</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${category.active ? "bg-[#DFF3E5] text-[#247A54]" : "bg-[#F0F3EE] text-[#6B7A89]"}`}>{category.active ? "Active" : "Inactive"}</span></div>
          {category.description && <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-[#6B7A89]">{category.description}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#D9E0D8] pt-3"><Button className="min-h-10 rounded-lg" onClick={() => startEdit(category)} variant="outline">Edit</Button>{deleteTarget?.id === category.id ? <div className="flex min-h-10 flex-1 flex-wrap items-center gap-2 rounded-lg bg-[#F0F3EE] px-2"><span className="mr-auto text-xs text-[#10233A]">Remove category?</span><Button className="min-h-9 rounded-lg" disabled={busy} onClick={() => setDeleteTarget(null)} size="sm" variant="ghost">Cancel</Button><Button className="min-h-9 rounded-lg" disabled={busy} onClick={() => void handleDelete(category)} size="sm" variant="destructive">Confirm</Button></div> : <Button aria-label={`Delete ${category.name}`} className="min-h-10 rounded-lg" disabled={busy} onClick={() => setDeleteTarget(category)} variant="ghost">Delete</Button>}</div>
        </div>
      </article>)}
    </div>}
  </div>
}
