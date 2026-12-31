import { cacheIncr } from "@/src/server/cache"

export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  const count = await cacheIncr(`rl:${key}`, windowSeconds)
  return { ok: count <= limit, remaining: Math.max(0, limit - count) }
}
