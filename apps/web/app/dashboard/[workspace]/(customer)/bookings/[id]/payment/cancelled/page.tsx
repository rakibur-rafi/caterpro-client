import Link from "next/link"
import { notFound } from "next/navigation"

export default async function PaymentCancelledPage({ params }: { params: Promise<{ workspace: string; id: string }> }) {
  const { workspace, id } = await params
  if (workspace !== "customer") notFound()
  return <section className="mx-auto max-w-xl rounded-2xl border border-[#D9E0D8] bg-white p-6 sm:p-9">
    <div className="mb-5 grid size-12 place-items-center rounded-full bg-[#FFF4D6] text-xl font-bold text-[#805B00]" aria-hidden="true">×</div>
    <h1 className="text-2xl font-semibold tracking-[-.03em] text-[#10233A]">Checkout cancelled</h1>
    <p className="mt-3 text-sm leading-6 text-[#526174]">You left Stripe Checkout before completing payment. Your booking is still available, and you can try again when you’re ready.</p>
    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
      <Link className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#2B8A61] px-5 text-sm font-semibold text-white hover:bg-[#247A54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61]" href={`/dashboard/customer/bookings/${id}/payment`}>Return to payment</Link>
      <Link className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#D9E0D8] px-5 text-sm font-semibold text-[#10233A] hover:bg-[#F3F6F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61]" href={`/dashboard/customer/bookings/${id}`}>View booking</Link>
    </div>
  </section>
}
