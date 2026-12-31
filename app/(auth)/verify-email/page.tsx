import Link from "next/link"

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams
  let ok = false
  if (token) {
    const res = await fetch(
      `${process.env.APP_URL ?? "http://localhost:3000"}/api/auth/verify-email?token=${token}`,
      {
        cache: "no-store",
      },
    )
    ok = res.ok
  }
  return (
    <div className="mx-auto my-10 max-w-md rounded-[4px] bg-[var(--nv-card)] p-6 shadow">
      <h1 className="mb-2 text-2xl font-bold">{ok ? "Email verified" : "Verification failed"}</h1>
      <Link href="/login" className="text-[var(--nv-blue)]">
        Continue to login
      </Link>
    </div>
  )
}
