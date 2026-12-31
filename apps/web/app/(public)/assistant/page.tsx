"use client"

export default function AssistantPage() {
  return <main className="bg-[#F8F9F5] px-4 py-14 sm:px-6 sm:py-20">
    <section className="mx-auto max-w-3xl rounded-2xl border border-[#D9E0D8] bg-white p-6 shadow-[0_2px_5px_rgba(6,27,49,0.07)] sm:p-10">
      <p className="text-sm font-medium text-[#247A54]">Catering guidance</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.035em] text-[#10233A] sm:text-4xl">Plan your event with CaterPro Assistant</h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-[#526174]">Share your event type, guest count, budget, and food preferences. The assistant can compare current published packages, explain their menus and pricing, and answer questions about booking and payment.</p>
      <div className="mt-7 flex flex-col gap-3 rounded-xl bg-[#F1F6F0] p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-[#10233A]">Start a conversation</p><p className="mt-1 text-sm text-[#6B7A89]">Your chat is available from the fixed button on every page.</p></div><button className="min-h-11 rounded-full bg-[#2B8A61] px-5 text-sm font-semibold text-white hover:bg-[#247A54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#247A54]" onClick={() => window.dispatchEvent(new Event("caterpro-assistant:open"))} type="button">Open assistant</button></div>
      <p className="mt-5 text-xs leading-5 text-[#6B7A89]">Package listings do not confirm event-date availability. Managers review and respond to booking requests. Full payment is available only after a completed event.</p>
    </section>
  </main>
}
