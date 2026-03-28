import PDFDocument from "pdfkit";
import { format } from "date-fns";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function formatCurrency(value: number) {
  return `₹${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      customer: true,
      user: { select: { name: true } },
      items: {
        include: { item: true },
      },
    },
  });

  if (!invoice) {
    return Response.json({ error: "Invoice not found" }, { status: 404 });
  }

  const store = await prisma.storeSettings.findFirst();
  const subTotal = invoice.items.reduce((sum, it) => sum + it.amount, 0);

  const doc = new PDFDocument({ size: "A4", margin: 50 });
  const chunks: Buffer[] = [];

  doc.on("data", (chunk) => chunks.push(chunk));

  const pdfBuffer = await new Promise<Buffer>((resolve) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));

    doc.fontSize(18).text(store?.storeName ?? "Invoice", { align: "left" });
    doc.moveDown(0.25);
    if (store?.address) doc.fontSize(10).text(store.address);
    if (store?.phone) doc.fontSize(10).text(`Phone: ${store.phone}`);
    if (store?.gstNumber) doc.fontSize(10).text(`GSTIN: ${store.gstNumber}`);

    doc.moveDown();
    doc.fontSize(12).text(`Invoice #: ${invoice.invoiceNumber}`);
    doc.text(`Date: ${format(invoice.createdAt, "PPP p")}`);
    doc.text(`Status: ${invoice.status}`);

    doc.moveDown();
    doc.fontSize(12).text("Bill To", { underline: true });
    doc.fontSize(10).text(invoice.customer?.name ?? "-");
    if (invoice.customer?.phone) doc.text(`Phone: ${invoice.customer.phone}`);
    if (invoice.customer?.address) doc.text(invoice.customer.address);

    doc.moveDown();
    doc.fontSize(12).text("Items", { underline: true });
    doc.moveDown(0.5);

    const tableTop = doc.y;
    const colItem = 50;
    const colWeight = 260;
    const colRate = 330;
    const colMaking = 410;
    const colAmount = 480;

    doc.fontSize(10).text("Item", colItem, tableTop);
    doc.text("Weight", colWeight, tableTop, { width: 60, align: "right" });
    doc.text("Rate", colRate, tableTop, { width: 60, align: "right" });
    doc.text("Making", colMaking, tableTop, { width: 60, align: "right" });
    doc.text("Amount", colAmount, tableTop, { width: 60, align: "right" });

    doc.moveDown(0.5);
    doc.moveTo(50, doc.y).lineTo(560, doc.y).strokeColor("#cccccc").stroke();
    doc.moveDown(0.5);

    invoice.items.forEach((row) => {
      doc.text(row.item?.name ?? "Item", colItem, doc.y);
      doc.text(row.weight.toFixed(2), colWeight, doc.y, { width: 60, align: "right" });
      doc.text(row.goldRate.toFixed(2), colRate, doc.y, { width: 60, align: "right" });
      doc.text(row.makingCharges.toFixed(2), colMaking, doc.y, { width: 60, align: "right" });
      const lineAmount = row.weight * row.goldRate + row.makingCharges;
      doc.text(lineAmount.toFixed(2), colAmount, doc.y, { width: 60, align: "right" });
      doc.moveDown(0.6);
    });

    doc.moveDown();
    doc.text(`Subtotal: ${formatCurrency(subTotal)}`, { align: "right" });
    doc.text(`GST: ${formatCurrency(invoice.gstAmount)}`, { align: "right" });
    doc.text(`Total: ${formatCurrency(invoice.totalAmount)}`, { align: "right" });

    if (store?.policy) {
      doc.moveDown();
      doc.fontSize(9).fillColor("#666666").text(store.policy);
    }

    doc.end();
  });

  return new Response(pdfBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename=invoice-${invoice.invoiceNumber}.pdf`,
    },
  });
}
