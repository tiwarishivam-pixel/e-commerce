import { prisma } from "@/src/server/db"

export async function sendSandboxEmail(toEmail: string, subject: string, body: string) {
  await prisma.emailOutbox.create({ data: { toEmail, subject, body } })
  if (process.env.SMTP_URL) {
    // Real SMTP is optional. Sandbox mailbox is the default so the app runs with no keys.
  }
}
