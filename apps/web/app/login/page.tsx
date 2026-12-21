import type { Metadata } from "next"
import { AuthForm } from "@/components/auth-form"

export const metadata: Metadata = { title: "Sign in | CaterPro", description: "Sign in to manage your CaterPro event plans and bookings." }

export default function LoginPage() {
  return <div className="bg-[#F8F9F5] px-4 py-8 sm:px-6 sm:py-12 lg:px-8"><AuthForm mode="login" /></div>
}
