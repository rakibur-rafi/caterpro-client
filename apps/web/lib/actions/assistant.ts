import { apiRequestPublic } from "@/lib/api/http"

export type AssistantChatMessage = { role: "user" | "assistant"; content: string }
export type AssistantPackageSuggestion = { id: string; name: string; categoryName: string; description: string; pricePerPerson: number; estimatedTotalBdt?: number; minimumGuests: number; menuItems: Array<{ name: string; foodCategory: string; description?: string }> }
export type AssistantReply = { answer: string; packages: AssistantPackageSuggestion[] }

export function askCaterProAssistant(messages: AssistantChatMessage[]) {
  return apiRequestPublic<AssistantReply>("/assistant/recommendations", { messages })
}
