import { PackageBrowser } from "@/components/package-browser/PackageBrowser"

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export default async function PackagesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const initial = Object.fromEntries(Object.entries(params).flatMap(([key, value]) => typeof value === "string" ? [[key, value]] : []))
  return <PackageBrowser initialParams={initial} />
}
