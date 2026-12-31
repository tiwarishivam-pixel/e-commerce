type Entry = { value: string; expiresAt: number }

const memory = new Map<string, Entry>()

async function redisClient() {
  if (!process.env.REDIS_URL) return null
  const { default: Redis } = await import("ioredis")
  const globalRedis = globalThis as unknown as { nivaanRedis?: InstanceType<typeof Redis> }
  if (!globalRedis.nivaanRedis) {
    globalRedis.nivaanRedis = new Redis(process.env.REDIS_URL)
  }
  return globalRedis.nivaanRedis
}

export async function cacheGet(key: string): Promise<string | null> {
  const redis = await redisClient()
  if (redis) return redis.get(key)
  const hit = memory.get(key)
  if (!hit) return null
  if (hit.expiresAt < Date.now()) {
    memory.delete(key)
    return null
  }
  return hit.value
}

export async function cacheSet(key: string, value: string, ttlSeconds: number) {
  const redis = await redisClient()
  if (redis) {
    await redis.set(key, value, "EX", ttlSeconds)
    return
  }
  memory.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 })
}

export async function cacheDel(key: string) {
  const redis = await redisClient()
  if (redis) {
    await redis.del(key)
    return
  }
  memory.delete(key)
}

export async function cacheIncr(key: string, ttlSeconds: number): Promise<number> {
  const redis = await redisClient()
  if (redis) {
    const count = await redis.incr(key)
    if (count === 1) await redis.expire(key, ttlSeconds)
    return count
  }
  const current = Number((await cacheGet(key)) ?? "0") + 1
  await cacheSet(key, String(current), ttlSeconds)
  return current
}

export async function cachePing(): Promise<boolean> {
  try {
    await cacheSet("health:ping", "1", 5)
    return (await cacheGet("health:ping")) === "1"
  } catch {
    return false
  }
}
