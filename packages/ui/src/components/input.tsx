import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return <input type={type} data-slot="input" className={cn("flex h-11 w-full min-w-0 rounded-lg border border-[#D9E0D8] bg-white px-3.5 py-2 text-sm text-[#10233A] shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-[#6B7A89] hover:border-[#AAB8AE] focus-visible:border-[#2B8A61] focus-visible:ring-3 focus-visible:ring-[#2B8A61]/15 disabled:cursor-not-allowed disabled:bg-[#F0F3EE] disabled:opacity-60 aria-invalid:border-red-600 aria-invalid:ring-3 aria-invalid:ring-red-600/15", className)} {...props} />
}

export { Input }
