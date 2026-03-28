import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { format } from "date-fns";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type InvoicePageProps = {
  params: { id: string };
};

export default async function InvoiceDetailsPage({ params }: InvoicePageProps) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: params.id },
    include: {
      customer: true,
      user: { select: { name: true } },
      items: {
        include: { item: true },
      },
    },
  });

  if (!invoice) {
    return notFound();
  }

  const store = await prisma.storeSettings.findFirst();

  const subTotal = invoice.items.reduce((sum, it) => sum + it.amount, 0);
  const gst = invoice.gstAmount;
  const total = invoice.totalAmount;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex justify-between items-start mb-6 print:mb-4">
        <div>
          <h1 className="text-2xl font-bold">{store?.storeName ?? "Invoice"}</h1>
          {store?.address && <p className="text-sm text-muted-foreground whitespace-pre-line">{store.address}</p>}
          {store?.phone && <p className="text-sm text-muted-foreground">Phone: {store.phone}</p>}
          {store?.gstNumber && <p className="text-sm text-muted-foreground">GSTIN: {store.gstNumber}</p>}
        </div>
        <div className="text-right text-sm">
          <p className="font-semibold">Invoice #{invoice.invoiceNumber}</p>
          <p>Date: {format(invoice.createdAt, "PPP p")}</p>
          <p>Status: <span className="capitalize">{invoice.status.toLowerCase()}</span></p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
        <div className="border rounded-md p-3">
          <p className="font-semibold mb-1">Bill To</p>
          <p>{invoice.customer?.name}</p>
          {invoice.customer?.phone && <p>Phone: {invoice.customer.phone}</p>}
          {invoice.customer?.address && <p className="whitespace-pre-line">{invoice.customer.address}</p>}
        </div>
        <div className="border rounded-md p-3">
          <p className="font-semibold mb-1">Created By</p>
          <p>{invoice.user?.name ?? "System"}</p>
        </div>
      </div>

      <div className="border rounded-md overflow-hidden mb-4">
        <table className="w-full text-sm border-collapse">
          <thead className="bg-muted">
            <tr>
              <th className="p-2 text-left">Item</th>
              <th className="p-2 text-left">SKU</th>
              <th className="p-2 text-right">Weight (g)</th>
              <th className="p-2 text-right">Gold Rate (₹/g)</th>
              <th className="p-2 text-right">Making (₹)</th>
              <th className="p-2 text-right">Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((row) => (
              <tr key={row.id} className="odd:bg-white even:bg-muted/40">
                <td className="p-2">{row.item?.name}</td>
                <td className="p-2 text-xs text-muted-foreground">{row.item?.sku}</td>
                <td className="p-2 text-right">{row.weight.toFixed(2)}</td>
                <td className="p-2 text-right">{row.goldRate.toLocaleString()}</td>
                <td className="p-2 text-right">{row.makingCharges.toLocaleString()}</td>
                <td className="p-2 text-right">{(row.weight * row.goldRate + row.makingCharges).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end mb-8 text-sm">
        <div className="w-64 border rounded-md p-3 space-y-1">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>₹{subTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">GST</span>
            <span>₹{gst.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-semibold border-t pt-2 mt-1">
            <span>Total</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {store?.policy && (
        <p className="text-xs text-muted-foreground border-t pt-3 whitespace-pre-line mb-6">
          {store.policy}
        </p>
      )}

      <div className="flex justify-end print:hidden mt-2">
        <Link href={`/api/billing/${invoice.id}/pdf`} target="_blank">
          <Button className="px-4 py-2 rounded-md bg-black text-white text-sm hover:bg-black/90">
            Download PDF
          </Button>
        </Link>
      </div>
    </div>
  );
}
