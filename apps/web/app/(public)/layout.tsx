import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"

export default function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="flex min-h-screen flex-col">
    <Navbar />
    <main className="flex-1" id="main-content">{children}</main>
    <Footer />
  </div>
}
