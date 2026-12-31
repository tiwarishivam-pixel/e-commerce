import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { listNotifications } from "@/src/modules/notifications/services/notify"

export default async function NotificationsPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/login")
  const items = await listNotifications(session.user.id)
  return (
    <div className="mx-auto max-w-3xl px-3 py-6">
      <h1 className="text-2xl font-semibold">Notifications</h1>
      <div className="mt-4 space-y-2">
        {items.map((item) => (
          <article key={item.id} className="rounded-[4px] bg-[var(--nv-card)] p-3">
            <p className="font-medium">{item.title}</p>
            <p className="text-sm text-[var(--nv-muted)]">{item.body}</p>
          </article>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-[var(--nv-muted)]">No notifications yet.</p>
        )}
      </div>
    </div>
  )
}
