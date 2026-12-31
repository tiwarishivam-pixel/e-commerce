import { ImportForm } from "@/src/modules/import/ui/import-form"

export default function AdminImportPage() {
  return (
    <div className="mx-auto max-w-2xl px-3 py-6">
      <h1 className="mb-2 text-2xl font-semibold">Admin catalog import</h1>
      <p className="mb-4 text-sm text-[var(--nv-muted)]">
        Upload a catalog JSON file. Partial failures stay in the import report.
      </p>
      <ImportForm />
    </div>
  )
}
