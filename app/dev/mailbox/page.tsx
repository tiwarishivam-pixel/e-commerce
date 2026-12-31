import { prisma } from "@/src/server/db"

export default async function MailboxPage() {
  if (process.env.NODE_ENV === "production") {
    return <p className="p-6">Mailbox is available in development only.</p>
  }
  const messages = await prisma.emailOutbox.findMany({ orderBy: { createdAt: "desc" }, take: 50 })
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">Sandbox mailbox</h1>
      <div className="space-y-3">
        {messages.map((msg) => (
          <article key={msg.id} className="rounded-[4px] bg-[var(--nv-card)] p-4 shadow-sm">
            <p className="text-xs text-[var(--nv-muted)]">{msg.toEmail}</p>
            <h2 className="font-semibold">{msg.subject}</h2>
            <p className="whitespace-pre-wrap text-sm">{msg.body}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
