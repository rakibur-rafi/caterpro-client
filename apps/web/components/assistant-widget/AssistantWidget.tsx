"use client"

import Link from "next/link"
import { useEffect, useRef, useState, type FormEvent } from "react"

import { askCaterProAssistant, type AssistantChatMessage, type AssistantPackageSuggestion } from "@/lib/actions/assistant"

type ChatMessage = AssistantChatMessage & { id: string; packages?: AssistantPackageSuggestion[] }

const starters = [
  "Birthday party for 80 guests, budget ৳40,000",
  "Suggest a vegetarian menu",
  "How does booking and payment work?",
]

function formatMoney(amount: number) {
  return `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 }).format(amount)}`
}

export function AssistantWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: "welcome", role: "assistant", content: "Hi, I’m CaterPro Assistant. Tell me about your event, guest count, budget, or food preferences and I’ll help you explore the published packages." }])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const openChat = () => setOpen(true)
    window.addEventListener("caterpro-assistant:open", openChat)
    return () => window.removeEventListener("caterpro-assistant:open", openChat)
  }, [])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, sending, open])

  async function send(value = input, append = true) {
    const content = value.trim()
    if (!content || sending) return
    const userMessage: ChatMessage = { id: crypto.randomUUID(), role: "user", content }
    const nextMessages = (append ? [...messages, userMessage] : messages).slice(-12)
    if (append) setMessages(nextMessages)
    setInput("")
    setError("")
    setSending(true)
    try {
      const result = await askCaterProAssistant(nextMessages.map(({ role, content: messageContent }) => ({ role, content: messageContent })))
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "assistant" as const, content: result.answer, packages: result.packages }].slice(-13))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "CaterPro Assistant could not reply. Try again.")
    } finally {
      setSending(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void send()
  }

  return <>
    {open && <section aria-label="CaterPro Assistant chat" aria-modal="false" className="fixed right-3 bottom-[5.25rem] z-[70] flex h-[min(72vh,42rem)] w-[min(25rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-[#C8D5C9] bg-[#F8F9F5] shadow-[0_18px_55px_rgba(6,27,49,0.24)] sm:right-5 sm:bottom-24" id="caterpro-assistant-chat" role="dialog">
      <header className="flex items-center justify-between gap-3 bg-[#0B2B47] px-4 py-3.5 text-white"><div className="flex min-w-0 items-center gap-3"><span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#DFF3E5] text-[#247A54]"><svg className="size-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-9 9v5a2 2 0 0 0 2 2h2v-7H5a7 7 0 0 1 14 0h-2v7h2a2 2 0 0 0 2-2v-5a9 9 0 0 0-9-9Z" /><path d="M9 20h4" /></svg></span><div className="min-w-0"><p className="truncate text-sm font-semibold">CaterPro Assistant</p><p className="text-xs text-[#DCE6EC]">Package and event planning help</p></div></div><button aria-label="Close CaterPro Assistant" className="flex size-10 shrink-0 items-center justify-center rounded-lg text-xl text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white" onClick={() => setOpen(false)} type="button">×</button></header>

      <div className="flex min-h-0 flex-1 flex-col"><div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3.5" ref={scrollRef}>
        {messages.map((message) => <article className={`max-w-[92%] rounded-2xl px-3.5 py-3 text-sm leading-6 ${message.role === "user" ? "ml-auto rounded-br-md bg-[#2B8A61] text-white" : "mr-auto rounded-bl-md border border-[#E1E8E0] bg-white text-[#10233A]"}`} key={message.id}><p className="whitespace-pre-wrap">{message.content}</p>{message.packages?.length ? <div className="mt-3 space-y-2">{message.packages.map((pkg) => <Link className="block rounded-xl border border-[#D9E0D8] bg-[#F8F9F5] p-3 text-[#10233A] transition-colors hover:border-[#9BB8A2] focus-visible:outline-2 focus-visible:outline-[#247A54]" href={`/packages/${pkg.id}`} key={pkg.id} onClick={() => setOpen(false)}><p className="font-semibold">{pkg.name}</p><p className="mt-0.5 text-xs text-[#6B7A89]">{pkg.categoryName} · {formatMoney(pkg.pricePerPerson)} per person · minimum {pkg.minimumGuests}</p>{pkg.estimatedTotalBdt !== undefined && <p className="mt-1 text-xs font-semibold text-[#10233A]">Estimated total: {formatMoney(pkg.estimatedTotalBdt)}</p>}<p className="mt-2 line-clamp-2 text-xs leading-5 text-[#526174]">{pkg.menuItems.slice(0, 4).map((item) => item.name).join(" · ") || pkg.description}</p><span className="mt-2 inline-block text-xs font-semibold text-[#247A54]">View package</span></Link>)}</div> : null}</article>)}
        {sending && <div aria-label="Assistant is writing" className="mr-auto flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-[#E1E8E0] bg-white px-4 py-3" role="status"><span className="size-1.5 animate-pulse rounded-full bg-[#247A54]" /><span className="size-1.5 animate-pulse rounded-full bg-[#247A54] [animation-delay:150ms]" /><span className="size-1.5 animate-pulse rounded-full bg-[#247A54] [animation-delay:300ms]" /><span className="sr-only">CaterPro Assistant is preparing a response</span></div>}
        {error && <div className="rounded-xl border border-[#E8B8B3] bg-[#FFF8F6] p-3 text-xs leading-5 text-[#8D2B22]" role="alert">{error}<button className="ml-2 font-semibold underline" onClick={() => { setError(""); const last = [...messages].reverse().find((message) => message.role === "user"); if (last) void send(last.content, false) }} type="button">Retry</button></div>}
        {messages.length === 1 && <div className="space-y-2 pt-1"><p className="px-1 text-[11px] font-semibold text-[#6B7A89]">TRY ASKING</p>{starters.map((starter) => <button className="block w-full rounded-xl border border-[#D9E0D8] bg-white px-3 py-2.5 text-left text-xs leading-5 text-[#526174] hover:border-[#A8BEAC] hover:text-[#10233A] focus-visible:outline-2 focus-visible:outline-[#247A54]" key={starter} onClick={() => void send(starter)} type="button">{starter}</button>)}</div>}
      </div>
      <form className="border-t border-[#D9E0D8] bg-white p-3" onSubmit={submit}><label className="sr-only" htmlFor="caterpro-assistant-message">Describe your event or ask a question</label><div className="flex items-end gap-2"><textarea className="max-h-28 min-h-11 min-w-0 flex-1 resize-y rounded-xl border border-[#D9E0D8] px-3 py-2.5 text-sm leading-5 text-[#10233A] outline-none placeholder:text-[#87939D] focus:border-[#2B8A61] focus:ring-2 focus:ring-[#2B8A61]/15" disabled={sending} id="caterpro-assistant-message" maxLength={1200} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send() } }} placeholder="Describe your event…" ref={inputRef} rows={1} value={input} /><button aria-label="Send message" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#2B8A61] text-white hover:bg-[#247A54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#247A54] disabled:cursor-not-allowed disabled:opacity-50" disabled={!input.trim() || sending} type="submit"><svg aria-hidden="true" className="size-[18px]" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg></button></div><p className="mt-1.5 px-1 text-[10px] text-[#78857D]">Package and price details come from current published listings.</p></form>
      </div>
    </section>}
    <button aria-controls="caterpro-assistant-chat" aria-expanded={open} aria-label={open ? "Close CaterPro Assistant" : "Open CaterPro Assistant"} className="fixed right-3 bottom-3 z-[71] inline-flex min-h-14 items-center gap-2.5 rounded-full bg-[#0B2B47] px-4 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(6,27,49,0.23)] transition-colors hover:bg-[#164563] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#247A54] sm:right-5 sm:bottom-5" onClick={() => setOpen((value) => !value)} type="button"><span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-[#DFF3E5] text-[#247A54]"><svg className="size-[18px]" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8Z" /></svg></span><span className="hidden sm:inline">Ask CaterPro</span></button>
  </>
}
