import { Inter } from "next/font/google"

import "@workspace/ui/globals.css"
import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@workspace/ui/components/sonner"
import { cn } from "@workspace/ui/lib/utils"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning className={cn("antialiased font-sans", inter.variable)}>
    <body><ThemeProvider>
      <a className="sr-only z-50 rounded-md bg-white px-4 py-3 font-semibold text-[#061B31] focus:not-sr-only focus:fixed focus:top-3 focus:left-3" href="#main-content">Skip to content</a>
      <Navbar />
      <Toaster />
      <main id="main-content">{children}</main>
      <Footer />
    </ThemeProvider></body>
  </html>
}
