import { notFound } from "next/navigation"
import { PaymentSuccess } from "@/components/payment-result/PaymentSuccess"

export default async function PaymentSuccessPage({ params }: { params: Promise<{ workspace: string; id: string }> }) {
  const { workspace, id } = await params
  if (workspace !== "customer") notFound()
  return <PaymentSuccess id={id} />
}
