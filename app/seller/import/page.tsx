import { ImportForm } from "@/src/modules/import/ui/import-form"

export default function SellerImportPage() {
  return (
    <div className="mx-auto max-w-2xl px-3 py-6">
      <h1 className="mb-2 text-2xl font-semibold">Seller catalog import</h1>
      <p className="mb-4 text-sm text-[var(--nv-muted)]">
        JSON is the primary format. Rows that fail validation are reported without stopping the rest
        of the file.
      </p>
      <ImportForm />
    </div>
  )
}
