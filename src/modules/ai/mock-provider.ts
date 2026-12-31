import type { AiProvider } from "@/src/modules/ai/types"

export const mockAiProvider: AiProvider = {
  async complete(prompt: string) {
    const q = prompt.toLowerCase()
    if (q.includes("phone") || q.includes("mobile")) {
      return "I found Nivaan phones with 128GB and 256GB variants. Open search for “phone” or ask me to compare two models."
    }
    if (q.includes("compare")) {
      return "Verdict: pick the higher-rated option if prices are within 10%. Check delivery date and return window before you buy."
    }
    return "I can search the Nivaan catalog, compare products, and add an item to your cart. Try “find wireless earbuds under 2000”."
  },
  async summarizeReviews(reviews: string[]) {
    return {
      summary: reviews.length
        ? "Buyers like the value and delivery speed. A few mention packaging."
        : "Not enough reviews yet for a confident summary.",
      pros: ["Good value for the price", "Clear specs", "Reliable delivery"],
      cons: ["Packaging can be basic", "Colour may vary slightly from photos"],
    }
  },
  async compareVerdict(titles: string[]) {
    return `${titles[0] ?? "Product A"} is the safer pick for most shoppers. ${titles[1] ?? "Product B"} wins only if you need its extra variant options.`
  },
  async listingFromPhoto(filename: string) {
    const lower = filename.toLowerCase()
    const categorySlug = lower.includes("shoe")
      ? "fashion"
      : lower.includes("phone")
        ? "mobiles"
        : "electronics"
    return {
      title: `Nivaan listing from ${filename}`,
      description: "Auto-generated demo listing. Review price, stock, and specs before publishing.",
      categorySlug,
    }
  },
}
