import { prisma } from "@/src/server/db"
import type { Prisma } from "@/src/generated/prisma"

export async function enqueueJob(type: string, payload: Prisma.InputJsonValue, runAt = new Date()) {
  return prisma.job.create({ data: { type, payload, runAt } })
}

export async function claimNextJob() {
  const rows = await prisma.$queryRaw<Array<{ id: string }>>`
    UPDATE "Job"
    SET status = 'RUNNING', "lockedAt" = NOW(), attempts = attempts + 1
    WHERE id = (
      SELECT id FROM "Job"
      WHERE status = 'QUEUED' AND "runAt" <= NOW()
      ORDER BY "runAt" ASC
      FOR UPDATE SKIP LOCKED
      LIMIT 1
    )
    RETURNING id
  `
  if (!rows[0]) return null
  return prisma.job.findUnique({ where: { id: rows[0].id } })
}

export async function finishJob(id: string, error?: string) {
  await prisma.job.update({
    where: { id },
    data: error ? { status: "FAILED", lastError: error } : { status: "DONE", lastError: null },
  })
}
