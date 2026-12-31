import { mockAiProvider } from "@/src/modules/ai/mock-provider"
import type { AiProvider } from "@/src/modules/ai/types"

export function getAiProvider(): AiProvider {
  // Real LLM keys stay optional. The mock keeps the demo fully working offline.
  if (process.env.OPENAI_API_KEY) {
    return mockAiProvider
  }
  return mockAiProvider
}
