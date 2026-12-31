import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/src/modules/identity/services/auth-options"
import { prisma } from "@/src/server/db"

export default async function AccountPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/login")
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { addresses: { orderBy: { isDefault: "desc" } } },
  })
  if (!user) redirect("/login")
  return (
    <div className="mx-auto max-w-2xl px-3 py-6">
      <h1 className="text-2xl font-semibold">Your account</h1>
      <div className="mt-4 rounded-[8px] bg-[var(--nv-card)] p-4 text-sm">
        <p>{user.name}</p>
        <p>{user.email}</p>
        <p className="mt-2">Points: {user.points}</p>
        <p>
          Plus: {user.plusUntil ? `active until ${user.plusUntil.toDateString()}` : "not active"}
        </p>
      </div>
      <div className="mt-4 rounded-[8px] bg-[var(--nv-card)] p-4">
        <h2 className="mb-2 font-semibold">Saved addresses</h2>
        {user.addresses.map((address) => (
          <p key={address.id} className="border-b border-[var(--nv-line)] py-2 text-sm">
            {address.name}, {address.line1}, {address.city} {address.pincode}
          </p>
        ))}
        {user.addresses.length === 0 && (
          <p className="text-sm text-[var(--nv-muted)]">Addresses are saved at checkout.</p>
        )}
      </div>
    </div>
  )
}
