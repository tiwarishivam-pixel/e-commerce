export type AiMessage = { role: "user" | "assistant"; content: string }

export type AiProvider = {
  complete(prompt: string): Promise<string>
  summarizeReviews(reviews: string[]): Promise<{ summary: string; pros: string[]; cons: string[] }>
  compareVerdict(titles: string[]): Promise<string>
  listingFromPhoto(
    filename: string,
  ): Promise<{ title: string; description: string; categorySlug: string }>
}
