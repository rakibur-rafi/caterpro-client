import { Inter, Noto_Sans } from "next/font/google"

import "@workspace/ui/globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@workspace/ui/components/sonner"
import { cn } from "@workspace/ui/lib/utils"
import { AssistantWidget } from "@/components/assistant-widget/AssistantWidget"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const notoSans = Noto_Sans({ subsets: ["latin"], variable: "--font-noto-sans" })
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning className={cn("antialiased font-sans", inter.variable, notoSans.variable)}>
    <body><ThemeProvider>
      <a className="sr-only z-50 rounded-md bg-white px-4 py-3 font-semibold text-[#061B31] focus:not-sr-only focus:fixed focus:top-3 focus:left-3" href="#main-content">Skip to content</a>
      <Toaster />
      <AssistantWidget />
      {children}
    </ThemeProvider></body>
  </html>
}
