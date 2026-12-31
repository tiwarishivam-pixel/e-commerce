"use client"

import { useRouter } from "next/navigation"

export function VoiceSearch() {
  const router = useRouter()
  return (
    <button
      type="button"
      className="text-sm text-[var(--nv-blue)]"
      onClick={() => {
        const Speech = (
          window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognition }
        ).webkitSpeechRecognition
        if (!Speech) {
          router.push("/search?q=earbuds")
          return
        }
        const recognition = new Speech()
        recognition.onresult = (event: SpeechRecognitionEvent) => {
          const said = event.results[0]?.[0]?.transcript
          if (said) router.push(`/search?q=${encodeURIComponent(said)}`)
        }
        recognition.start()
      }}
    >
      Voice search
    </button>
  )
}

type SpeechRecognition = {
  start: () => void
  onresult: ((event: SpeechRecognitionEvent) => void) | null
}
type SpeechRecognitionEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> }
