import { PDFDocument, StandardFonts, rgb } from "pdf-lib"
import type { getOrderForUser } from "@/src/modules/orders/services/orders"

type Order = NonNullable<Awaited<ReturnType<typeof getOrderForUser>>>

export async function buildInvoicePdf(order: Order) {
  const pdf = await PDFDocument.create()
  const page = pdf.addPage([595, 842])
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  let y = 800
  page.drawText("Nivaan tax invoice", {
    x: 48,
    y,
    size: 18,
    font: bold,
    color: rgb(0.16, 0.45, 0.94),
  })
  y -= 28
  page.drawText(`Order ${order.id}`, { x: 48, y, size: 11, font })
  y -= 18
  page.drawText(`Status ${order.status}`, { x: 48, y, size: 11, font })
  y -= 28
  for (const item of order.items) {
    page.drawText(`${item.title} x ${item.quantity}  Rs ${(item.pricePaise / 100).toFixed(0)}`, {
      x: 48,
      y,
      size: 11,
      font,
    })
    y -= 16
  }
  y -= 12
  page.drawText(`Total Rs ${(order.totalPaise / 100).toFixed(0)}`, {
    x: 48,
    y,
    size: 13,
    font: bold,
  })
  return pdf.save()
}
