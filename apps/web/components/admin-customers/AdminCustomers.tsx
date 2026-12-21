"use client"

import Image from "next/image"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { updateCustomerRole } from "@/lib/actions/admin-users"
import { getAdminCustomer, getAdminCustomers, type AdminUser } from "@/lib/api/admin-users"

const PAGE_SIZE = 12

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "C"
}

function joinedDate(value?: string) {
  if (!value) return "Not available"
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "Not available" : new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date)
}

function UserAvatar({ user, size = "size-10" }: { user: Pick<AdminUser, "name" | "image">; size?: string }) {
  return user.image
    ? <Image alt="" aria-hidden className={`${size} shrink-0 rounded-full object-cover`} height={40} src={user.image} unoptimized width={40} />
    : <span aria-hidden="true" className={`${size} flex shrink-0 items-center justify-center rounded-full bg-[#DFF3E5] text-xs font-semibold text-[#247A54]`}>{initials(user.name)}</span>
}

function CustomerSummary({ user, onView }: { user: AdminUser; onView: (user: AdminUser) => void }) {
  return <article className="rounded-xl border border-[#D9E0D8] bg-white p-4 transition-[border-color,box-shadow] duration-200 hover:border-[#AAB8AE] hover:shadow-[0_4px_14px_rgba(6,27,49,0.06)]">
    <div className="flex min-w-0 items-center gap-3"><UserAvatar user={user} /><div className="min-w-0"><h3 className="truncate text-sm font-semibold text-[#10233A]">{user.name}</h3><p className="truncate text-xs text-[#6B7A89]">{user.email}</p></div></div>
    <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#D9E0D8] pt-3"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${user.status === "active" ? "bg-[#DFF3E5] text-[#247A54]" : "bg-[#F0F3EE] text-[#6B7A89]"}`}>{user.status}</span><Button className="min-h-10 rounded-lg px-3" onClick={() => onView(user)} variant="outline">View details</Button></div>
  </article>
}

export function AdminCustomers() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [search, setSearch] = useState("")
  const [appliedSearch, setAppliedSearch] = useState("")
  const [page, setPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState(false)
  const [role, setRole] = useState<"manager" | "admin">("manager")
  const [roleSaving, setRoleSaving] = useState(false)
  const detailRequestId = useRef(0)

  useEffect(() => {
    let current = true
    setLoading(true)
    setLoadError(false)
    getAdminCustomers({ search: appliedSearch, page, limit: PAGE_SIZE }).then((result) => {
      if (!current) return
      setUsers(result.data)
      setTotalItems(result.meta?.totalItems ?? result.data.length)
      setTotalPages(result.meta?.totalPages ?? 1)
    }).catch((error: unknown) => {
      if (!current) return
      setLoadError(true)
      toast.error(error instanceof Error ? error.message : "Customers could not be loaded. Try again.")
    }).finally(() => {
      if (current) setLoading(false)
    })
    return () => { current = false }
  }, [appliedSearch, page, refresh])

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPage(1)
    setAppliedSearch(search.trim())
  }

  function openDetails(user: AdminUser) {
    const requestId = ++detailRequestId.current
    setSelectedId(user.id)
    setSelectedUser(null)
    setDetailError(false)
    setDetailLoading(true)
    setRole("manager")
    void getAdminCustomer(user.id).then((detail) => {
      if (detailRequestId.current === requestId) setSelectedUser(detail)
    }).catch((error: unknown) => {
      if (detailRequestId.current === requestId) {
        setDetailError(true)
        toast.error(error instanceof Error ? error.message : "Customer details could not be loaded.")
      }
    }).finally(() => { if (detailRequestId.current === requestId) setDetailLoading(false) })
  }

  function closeDetails() {
    detailRequestId.current += 1
    setSelectedId(null)
    setSelectedUser(null)
    setDetailError(false)
  }

  async function handleRoleChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedId) return
    setRoleSaving(true)
    const toastId = toast.loading("Updating customer role…")
    try {
      await updateCustomerRole(selectedId, role)
      toast.success(`Customer is now a ${role === "admin" ? "administrator" : "manager"}.`, { id: toastId })
      closeDetails()
      if (users.length === 1 && page > 1) setPage((current) => current - 1)
      else setRefresh((current) => current + 1)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The role could not be updated. Try again.", { id: toastId })
    } finally {
      setRoleSaving(false)
    }
  }

  const canPrevious = page > 1
  const canNext = page < totalPages

  return <div className="space-y-6">
    <header className="space-y-2"><p className="text-sm font-medium text-[#247A54]">Account management</p><h2 className="text-2xl font-semibold tracking-[-0.03em] text-[#10233A] sm:text-3xl">Customers</h2><p className="max-w-2xl text-sm leading-6 text-[#6B7A89]">Find registered customers, review their account details, and assign an administrator or manager role.</p></header>

    <section aria-label="Search customers" className="rounded-xl border border-[#D9E0D8] bg-white p-3 sm:p-4">
      <form className="flex flex-col gap-2 sm:flex-row" onSubmit={submitSearch}>
        <div className="relative min-w-0 flex-1"><label className="sr-only" htmlFor="customer-search">Search by name or email</label><svg aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#6B7A89]" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg><Input className="pl-10" id="customer-search" onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or email" type="search" value={search} /></div>
        <Button className="min-h-11 rounded-lg bg-[#2B8A61] px-5 text-white hover:bg-[#247A54]" type="submit">Search</Button>
        {appliedSearch && <Button className="min-h-11 rounded-lg" onClick={() => { setSearch(""); setAppliedSearch(""); setPage(1) }} type="button" variant="outline">Clear</Button>}
      </form>
    </section>

    <section aria-label="Customer results" aria-live="polite" className="space-y-3">
      <div className="flex min-h-7 items-center justify-between gap-3"><p className="text-sm text-[#6B7A89]">{loading ? "Loading customers…" : `${totalItems} ${totalItems === 1 ? "customer" : "customers"}`}{appliedSearch ? ` matching “${appliedSearch}”` : ""}</p>{!loading && totalPages > 0 && <p className="text-xs text-[#6B7A89]">Page {page} of {totalPages}</p>}</div>

      {loading ? <div className="grid gap-3 md:hidden">{[0, 1, 2].map((item) => <div aria-hidden="true" className="h-24 animate-pulse rounded-xl border border-[#D9E0D8] bg-white" key={item} />)}</div> : loadError ? <div className="rounded-xl border border-[#D9E0D8] bg-white px-5 py-12 text-center"><h3 className="font-semibold text-[#10233A]">Customers could not load</h3><p className="mt-2 text-sm text-[#6B7A89]">Check the connection and try again.</p><Button className="mt-5 rounded-lg" onClick={() => setRefresh((current) => current + 1)} variant="outline">Try again</Button></div> : users.length === 0 ? <div className="rounded-xl border border-dashed border-[#AAB8AE] bg-white px-5 py-12 text-center"><h3 className="font-semibold text-[#10233A]">No customers found</h3><p className="mt-2 text-sm text-[#6B7A89]">{appliedSearch ? "Try a different name or email." : "Registered customer accounts will appear here."}</p></div> : <>
        <div className="grid gap-3 md:hidden">{users.map((user) => <CustomerSummary key={user.id} onView={openDetails} user={user} />)}</div>
        <div className="hidden overflow-hidden rounded-xl border border-[#D9E0D8] bg-white md:block"><table className="w-full border-collapse text-left"><thead className="bg-[#F0F3EE]"><tr><th className="px-5 py-3 text-xs font-semibold text-[#6B7A89]" scope="col">Customer</th><th className="px-5 py-3 text-xs font-semibold text-[#6B7A89]" scope="col">Status</th><th className="px-5 py-3 text-xs font-semibold text-[#6B7A89]" scope="col">Joined</th><th className="px-5 py-3 text-right text-xs font-semibold text-[#6B7A89]" scope="col">Details</th></tr></thead><tbody className="divide-y divide-[#D9E0D8]">{users.map((user) => <tr className="transition-colors hover:bg-[#F8F9F5]" key={user.id}><td className="px-5 py-3.5"><div className="flex min-w-0 items-center gap-3"><UserAvatar user={user} /><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#10233A]">{user.name}</p><p className="truncate text-xs text-[#6B7A89]">{user.email}</p></div></div></td><td className="px-5 py-3.5"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${user.status === "active" ? "bg-[#DFF3E5] text-[#247A54]" : "bg-[#F0F3EE] text-[#6B7A89]"}`}>{user.status}</span></td><td className="px-5 py-3.5 text-sm text-[#6B7A89]">{joinedDate(user.createdAt)}</td><td className="px-5 py-3.5 text-right"><Button className="min-h-10 rounded-lg" onClick={() => openDetails(user)} variant="outline">View details</Button></td></tr>)}</tbody></table></div>
      </>}

      {!loading && !loadError && totalPages > 1 && <nav aria-label="Customer pages" className="flex flex-col items-center justify-between gap-3 border-t border-[#D9E0D8] pt-4 sm:flex-row"><p className="text-xs text-[#6B7A89]">Showing {Math.min((page - 1) * PAGE_SIZE + 1, totalItems)}–{Math.min(page * PAGE_SIZE, totalItems)} of {totalItems}</p><div className="flex w-full gap-2 sm:w-auto"><Button className="min-h-11 flex-1 rounded-lg sm:flex-none" disabled={!canPrevious} onClick={() => setPage((current) => current - 1)} variant="outline">Previous</Button><Button className="min-h-11 flex-1 rounded-lg sm:flex-none" disabled={!canNext} onClick={() => setPage((current) => current + 1)} variant="outline">Next</Button></div></nav>}
    </section>

    <Dialog.Root open={selectedId !== null} onOpenChange={(open) => { if (!open) closeDetails() }}>
      <DialogContent aria-describedby="customer-detail-description" aria-labelledby="customer-detail-title">
        <div className="flex items-start justify-between gap-4"><div><Dialog.Title className="text-xl font-semibold tracking-[-0.02em] text-[#10233A]" id="customer-detail-title">Customer details</Dialog.Title><Dialog.Description className="mt-1 text-sm leading-5 text-[#6B7A89]" id="customer-detail-description">Review the account and, if needed, assign a new role.</Dialog.Description></div><Dialog.Close aria-label="Close customer details" className="flex size-10 shrink-0 items-center justify-center rounded-lg text-xl text-[#6B7A89] transition-colors hover:bg-[#F0F3EE] hover:text-[#10233A] focus-visible:outline-2 focus-visible:outline-[#2B8A61]">×</Dialog.Close></div>
        {detailLoading ? <div aria-live="polite" className="mt-6 space-y-4"><div className="h-14 animate-pulse rounded-lg bg-[#F0F3EE]" /><div className="h-20 animate-pulse rounded-lg bg-[#F0F3EE]" /></div> : detailError ? <div className="py-8 text-center"><p className="text-sm text-[#6B7A89]">Customer details could not load.</p><Button className="mt-4 rounded-lg" onClick={() => { const customer = users.find((item) => item.id === selectedId); if (customer) openDetails(customer) }} variant="outline">Try again</Button></div> : selectedUser && <>
          <div className="mt-6 flex items-center gap-4 border-b border-[#D9E0D8] pb-5"><UserAvatar size="size-14" user={selectedUser} /><div className="min-w-0"><h3 className="truncate text-base font-semibold text-[#10233A]">{selectedUser.name}</h3><p className="truncate text-sm text-[#6B7A89]">{selectedUser.email}</p></div></div>
          <dl className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2"><div><dt className="text-xs font-medium text-[#6B7A89]">Account role</dt><dd className="mt-1 text-sm font-medium capitalize text-[#10233A]">{selectedUser.role}</dd></div><div><dt className="text-xs font-medium text-[#6B7A89]">Account status</dt><dd className="mt-1 text-sm font-medium capitalize text-[#10233A]">{selectedUser.status}</dd></div><div><dt className="text-xs font-medium text-[#6B7A89]">Email verification</dt><dd className="mt-1 text-sm font-medium text-[#10233A]">{selectedUser.emailVerified ? "Verified" : "Not verified"}</dd></div><div><dt className="text-xs font-medium text-[#6B7A89]">Joined</dt><dd className="mt-1 text-sm font-medium text-[#10233A]">{joinedDate(selectedUser.createdAt)}</dd></div>{selectedUser.phone && <div><dt className="text-xs font-medium text-[#6B7A89]">Phone</dt><dd className="mt-1 text-sm font-medium text-[#10233A]">{selectedUser.phone}</dd></div>}</dl>
          <form className="mt-6 space-y-3 border-t border-[#D9E0D8] pt-5" onSubmit={handleRoleChange}><div><h3 className="text-sm font-semibold text-[#10233A]">Change customer role</h3><p className="mt-1 text-xs leading-5 text-[#6B7A89]">Promoting this account removes it from the customer list.</p></div><div className="flex flex-col gap-2 sm:flex-row"><div className="min-w-0 flex-1"><Label className="sr-only" htmlFor="customer-new-role">New role</Label><Select onValueChange={(value) => { if (value === "manager" || value === "admin") setRole(value) }} value={role}><SelectTrigger aria-label="New role" className="min-h-11" id="customer-new-role"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="manager">Manager</SelectItem><SelectItem value="admin">Admin</SelectItem></SelectContent></Select></div><Button className="min-h-11 rounded-lg bg-[#2B8A61] px-5 text-white hover:bg-[#247A54]" disabled={roleSaving} type="submit">{roleSaving ? "Updating…" : "Update role"}</Button></div></form>
        </>}
      </DialogContent>
    </Dialog.Root>
  </div>
}
