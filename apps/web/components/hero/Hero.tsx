import Link from "next/link"
import { Button } from "@workspace/ui/components/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
export function Hero() {
  const demoCategories = [
    { id: "64f000000000000000000001", label: "Wedding Catering" },
    { id: "64f000000000000000000002", label: "Corporate Catering" },
    { id: "64f000000000000000000003", label: "Birthday Parties" },
    { id: "64f000000000000000000004", label: "Outdoor Events" },
  ]

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-0 items-center overflow-hidden bg-[#061B31] py-14 text-white sm:min-h-[560px] sm:py-16 lg:min-h-[650px] lg:py-0"
      style={{
        backgroundImage:
          "linear-gradient(90deg, rgba(6,27,49,.96) 0%, rgba(6,27,49,.78) 52%, rgba(6,27,49,.63) 100%), linear-gradient(0deg, rgba(6,27,49,.4), rgba(6,27,49,.1)), url('https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=2400&q=85')",
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    >
      <div className="relative mx-auto w-full max-w-[1140px] px-5 sm:px-8 xl:px-0">
        <div className="mx-auto max-w-[850px] text-center">
          <p className="mx-auto inline-flex rounded-full bg-[#DFF3E5] px-4 py-2 text-[11px] font-bold tracking-[0.08em] text-[#247A54]">
            {"THE SMARTER WAY TO CATER"}
          </p>
          <h1
            className="mx-auto mt-5 max-w-[800px] text-[clamp(2.25rem,7.5vw,3.5rem)] leading-[1.08] font-semibold tracking-[-0.045em] text-balance sm:mt-6"
            id="hero-title"
          >
            {"Make every occasion deliciously memorable."}
          </h1>
          <p className="mx-auto mt-4 max-w-[680px] px-1 text-[15px] leading-6 text-[#DCE6EC] sm:mt-5 sm:px-0 sm:text-lg sm:leading-8">
            {"Discover catering packages for every occasion. From intimate gatherings to grand celebrations, find the right catering service for your event with CaterPro."}
          </p>

          <form
            action="/packages"
            className="mx-auto mt-7 grid max-w-[860px] grid-cols-1 gap-2 rounded-2xl border border-[#D9E0D8] bg-white p-2.5 text-left shadow-[0_8px_28px_rgba(6,27,49,0.16)] sm:mt-8 sm:grid-cols-2 sm:gap-2.5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center md:gap-3"
            method="get"
            role="search"
          >
            <div className="min-w-0 px-2.5 py-1.5 sm:px-3">
              <span className="mb-1.5 block text-[10px] font-bold tracking-[0.06em] text-[#2B8A61]">
                {"CATEGORY"}
              </span>
              <Select name="categoryId">
                <SelectTrigger aria-label={"CATEGORY"}>
                  <SelectValue placeholder={"All categories"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{"All categories"}</SelectItem>
                  {demoCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <label className="min-w-0 border-t border-[#D9E0D8] px-2.5 py-2.5 sm:border-t-0 sm:border-l sm:px-3 sm:py-1.5">
              <span className="mb-1.5 block text-[10px] font-bold tracking-[0.06em] text-[#2B8A61]">
                {"MIN PRICE / PERSON"}
              </span>
              <span className="flex min-h-9 items-center gap-2 text-sm font-medium text-[#10233A]">
                <span aria-hidden="true" className="text-[#6B7A89]">৳</span>
                <input
                  className="w-full min-w-0 border-0 bg-transparent text-sm font-medium text-[#10233A] outline-none placeholder:font-normal placeholder:text-[#6B7A89] focus-visible:ring-0"
                  inputMode="numeric"
                  min="0"
                  name="minPrice"
                  placeholder={"No minimum"}
                  step="1"
                  type="number"
                />
              </span>
            </label>
            <Button
              className="min-h-10 w-full shrink-0 rounded-lg bg-[#061B31] px-5 text-sm font-semibold text-white transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[#0B2B47] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#2B8A61] active:translate-y-0 sm:col-span-2 md:col-span-1 md:w-auto motion-reduce:transition-none"
              type="submit"
            >
              {"Search packages"}
            </Button>
          </form>

          <div className="mt-4 flex flex-col items-stretch justify-center gap-3 sm:mt-5 sm:flex-row sm:items-center">
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#2B8A61] px-5 text-center text-[13px] font-semibold text-white shadow-sm transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[#247A54] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white active:translate-y-0 sm:px-6 motion-reduce:transition-none"
              href="/packages"
            >
              {"Explore catering packages"}
            </Link>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 bg-white/10 px-5 text-center text-[13px] font-semibold text-white backdrop-blur-sm transition-colors duration-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white sm:px-6 motion-reduce:transition-none"
              href={{ pathname: "/register", query: { type: "manager" } }}
            >
              {"Become a catering partner"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}



