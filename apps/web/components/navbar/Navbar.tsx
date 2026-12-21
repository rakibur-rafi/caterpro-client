import Link from "next/link"

type NavigationLink = { href: string; label: string }

function NavigationLinks({ links, mobile = false }: { links: NavigationLink[]; mobile?: boolean }) {
  return <ul className={mobile ? "flex flex-col gap-3 text-[15px] text-white/90" : "hidden items-center gap-7 text-[13px] text-white/80 lg:flex"}>
    {links.map((link) => <li key={link.label}><Link className="rounded-sm transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8CE0B4] motion-reduce:transition-none" href={link.href}>{link.label}</Link></li>)}
  </ul>
}

export function Navbar() {
  const links = [
    { href: "/", label: "Home" }, { href: "/packages", label: "Catering Packages" },
    { href: "/packages#categories", label: "Categories" }, { href: "/#how-it-works", label: "How It Works" },
    { href: "/about", label: "About Us" },
  ]

  return <header className="top-0 sticky z-20 bg-[#061B31]/80 backdrop-blur-lg text-white">
    <div className="mx-auto flex h-[76px] max-w-[1140px] items-center justify-between px-5 sm:px-8 xl:px-0">
      <Link aria-label="CaterPro home" className="flex shrink-0 items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8CE0B4]" href="/">
        <span aria-hidden="true" className="size-7 rounded-full bg-[#2B8A61]" /><span className="text-[16px] font-bold tracking-[-0.02em]">CATERPRO</span>
      </Link>
      <nav aria-label="Main navigation" className="hidden lg:mx-8 lg:block"><NavigationLinks links={links} /></nav>
      <div className="hidden shrink-0 items-center gap-4 lg:flex">
        <Link className="rounded-sm px-1 py-2 text-[13px] text-white/90 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8CE0B4]" href="/login">Log in</Link>
        <Link className="rounded-full bg-white px-5 py-2.5 text-[12px] font-semibold text-[#061B31] shadow-sm transition-colors hover:bg-[#DFF3E5] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#8CE0B4]" href="/register">Sign up</Link>
      </div>
      <details className="group relative lg:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-white/20 px-3 text-sm font-medium outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#8CE0B4] [&::-webkit-details-marker]:hidden sm:px-4">
          <span aria-hidden="true" className="flex w-4 flex-col gap-1"><span className="h-px w-full bg-current" /><span className="h-px w-full bg-current" /><span className="h-px w-full bg-current" /></span>Menu
        </summary>
        <div className="absolute right-0 top-[calc(100%+12px)] w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-white/10 bg-[#0B2B47] p-4 shadow-xl">
          <nav aria-label="Mobile navigation"><NavigationLinks links={links} mobile />
            <div className="mt-3 flex justify-between gap-2 border-t border-white/10 pt-3">
              <div className="flex gap-2"><Link className="rounded-lg px-3 py-2.5 text-sm text-white/85 hover:bg-white/10" href="/login">Log in</Link><Link className="rounded-lg bg-white px-3 py-2.5 text-sm font-semibold text-[#061B31] hover:bg-[#DFF3E5]" href="/register">Sign up</Link></div>
            </div>
          </nav>
        </div>
      </details>
    </div>
  </header> 
}

