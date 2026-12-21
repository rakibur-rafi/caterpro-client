import { notFound } from "next/navigation"
import type { DashboardRole } from "@/components/dashboard-shell"

const sections: Record<DashboardRole, Record<string, { title: string; description: string }>> = {
  customer: {
    bookings: { title: "My bookings", description: "Your event requests and booking updates will appear here." },
    payments: { title: "Payments", description: "Your completed event payments and receipts will appear here." },
    profile: { title: "Profile", description: "Your account details and preferences will appear here." },
  },
  manager: {
    packages: { title: "Packages", description: "Your catering packages and menu details will appear here." },
    bookings: { title: "Bookings", description: "Customer requests and their current status will appear here." },
    events: { title: "Events", description: "Your upcoming and completed catering events will appear here." },
    payments: { title: "Payments", description: "Payment activity for your completed events will appear here." },
    profile: { title: "Profile", description: "Your business and account details will appear here." },
  },
  admin: {
    customers: { title: "Customers", description: "Customer account records will appear here." },
    managers: { title: "Managers", description: "Catering manager accounts and status will appear here." },
    categories: { title: "Categories", description: "Marketplace catering categories will appear here." },
    packages: { title: "Packages", description: "Marketplace package records will appear here." },
    bookings: { title: "Bookings", description: "Platform booking activity will appear here." },
    transactions: { title: "Transactions", description: "Payment transaction records will appear here." },
  },
}

export default async function DashboardSectionPage({ params }: { params: Promise<{ workspace: string; section: string[] }> }) {
  const { workspace, section } = await params
  if (!(workspace in sections)) notFound()
  const content = sections[workspace as DashboardRole][section.join("/")]
  if (!content) notFound()

  return <div className="space-y-6">
    <div><p className="text-sm font-medium text-[#247A54]">Workspace</p><h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#10233A] sm:text-3xl">{content.title}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#6B7A89]">{content.description}</p></div>
    <section aria-label={`${content.title} status`} className="rounded-xl border border-[#D9E0D8] bg-white p-5 sm:p-7"><div className="flex items-start gap-3"><span aria-hidden="true" className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-[#DFF3E5] text-[#247A54]"><svg className="size-[18px]" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></svg></span><div><h3 className="text-sm font-semibold text-[#10233A]">Section ready</h3><p className="mt-1 max-w-2xl text-sm leading-6 text-[#6B7A89]">This view will show its current data once the dashboard API is connected.</p></div></div></section>
  </div>
}
