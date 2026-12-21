import Link from "next/link"

export function Footer() {
  const year = new Date().getFullYear()
  const groups = [
    { title: "Explore", links: [{ href: "/packages", label: "Catering packages" }, { href: "/packages#categories", label: "Categories" }, { href: "/#how-it-works", label: "How it works" }] },
    { title: "CaterPro", links: [{ href: "/about", label: "About us" }, { href: "/register?type=manager", label: "Become a partner" }, { href: "/contact", label: "Contact" }] },
  ]

  return <footer className="border-t border-[#D9E0D8] bg-[#F0F3EE] text-[#10233A]">
    <div className="mx-auto max-w-[1140px] px-5 pt-12 pb-7 sm:px-8 sm:pt-14 xl:px-0">
      <div className="grid grid-cols-1 gap-9 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-9 xl:grid-cols-[1.5fr_1fr_1fr_1fr] xl:gap-14">
        <div className="min-w-0 max-w-[280px]"><Link className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2B8A61]" href="/"><span aria-hidden="true" className="size-6 rounded-full bg-[#2B8A61]" /><span className="text-[16px] font-bold tracking-[-0.02em]">CATERPRO</span></Link><p className="mt-4 text-sm leading-6 text-[#6B7A89]">A simpler way to discover, book, and manage catering for every occasion.</p></div>
        {groups.map((group) => <nav aria-label={group.title} className="min-w-0" key={group.title}><h2 className="text-[11px] font-bold tracking-[0.06em] text-[#247A54]">{group.title}</h2><ul className="mt-4 flex flex-col gap-3">{group.links.map((link) => <li key={link.label}><Link className="text-sm text-[#6B7A89] transition-colors duration-200 hover:text-[#10233A] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61] motion-reduce:transition-none" href={link.href}>{link.label}</Link></li>)}</ul></nav>)}
        <div className="min-w-0"><h2 className="text-[11px] font-bold tracking-[0.06em] text-[#247A54]">Support</h2><p className="mt-4 max-w-[220px] text-sm leading-6 text-[#6B7A89]">Need help planning your event? Our team is here to help.</p><Link className="mt-3 inline-flex text-sm font-semibold text-[#10233A] underline decoration-[#2B8A61]/50 underline-offset-4 transition-colors hover:text-[#247A54] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B8A61] motion-reduce:transition-none" href="/contact">Get in touch</Link></div>
      </div>
      <div className="mt-10 flex flex-col gap-3 border-t border-[#D9E0D8] pt-5 text-xs text-[#6B7A89] sm:flex-row sm:items-center sm:justify-between"><p>Copyright {year} CaterPro. All rights reserved.</p><p>Made for moments worth sharing.</p></div>
    </div>
  </footer>
}
