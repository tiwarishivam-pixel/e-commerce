import Link from "next/link"

export default function HomePage() {
  return (
    <div className="mx-auto max-w-[1500px] px-3 py-4">
      <section className="mb-4 rounded-[8px] bg-[var(--nv-blue)] px-6 py-10 text-white">
        <p className="text-sm uppercase tracking-wide text-[var(--nv-yellow)]">Nivaan sale</p>
        <h1 className="mt-2 text-3xl font-bold">Big deals. Clear prices. Fast delivery.</h1>
        <p className="mt-2 max-w-xl text-white/90">
          A marketplace built for comparison shopping: MRP, discount, ratings, and a named delivery
          date before you buy.
        </p>
        <Link
          href="/search"
          className="mt-5 inline-flex h-10 items-center rounded-[4px] bg-[var(--nv-cart)] px-5 font-semibold text-[var(--nv-ink)]"
        >
          Shop now
        </Link>
      </section>
      <p className="text-sm text-[var(--nv-muted)]">
        Catalog rails load after the JSON seed in Round 2.
      </p>
    </div>
  )
}
