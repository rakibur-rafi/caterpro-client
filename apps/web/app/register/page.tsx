import type { Metadata } from "next"
import { AuthForm } from "@/components/auth-form"

export const metadata: Metadata = { title: "Create account | CaterPro", description: "Create your CaterPro account to save and manage your event plans." }

export default function RegisterPage() {
  return <div className="bg-[#F8F9F5] px-4 py-8 sm:px-6 sm:py-12 lg:px-8"><AuthForm mode="register" /></div>
}
