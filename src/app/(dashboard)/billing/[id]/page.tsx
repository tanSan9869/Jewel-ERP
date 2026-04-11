import { getInvoiceDetails } from "@/app/actions/billing";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Printer, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "Invoice Print | Jewellery ERP",
};

export default async function InvoicePage({ params }: { params: { id: string } }) {
  const invoice = await getInvoiceDetails(params.id);

  if (!invoice) {
    notFound();
  }

  // Calculate totals
  const subTotal = invoice.totalAmount;
  const gstAmount = invoice.gstAmount;
  const grandTotal = subTotal + gstAmount;

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center print:hidden">
        <Link href="/billing">
          <Button variant="ghost">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Invoices
          </Button>
        </Link>
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4 mr-2" /> Print Invoice
        </Button>
      </div>

      <Card className="print:shadow-none print:border-none">
        <CardHeader className="text-center border-b pb-4">
          <CardTitle className="text-3xl font-bold tracking-tight uppercase">Jewellery ERP Store</CardTitle>
          <p className="text-sm text-muted-foreground">123 Market Street, Mumbai, India</p>
          <p className="text-sm text-muted-foreground">GSTIN: 27AABCU9603R1ZN</p>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div>
              <h3 className="font-semibold text-lg mb-2">Billed To:</h3>
              <p className="font-medium text-lg">{invoice.customer.name}</p>
              <p className="text-muted-foreground">{invoice.customer.phone}</p>
              {invoice.customer.address && <p className="text-muted-foreground">{invoice.customer.address}</p>}
            </div>
            <div className="text-right">
              <h3 className="font-semibold text-lg mb-2">Invoice Details:</h3>
              <p><strong>Invoice #:</strong> {invoice.invoiceNumber}</p>
              <p><strong>Date:</strong> {format(new Date(invoice.createdAt), "dd MMM yyyy")}</p>
              <p>
                <strong>Status:</strong> 
                <Badge variant={invoice.status === "PAID" ? "default" : "secondary"} className="ml-2">
                  {invoice.status}
                </Badge>
              </p>
            </div>
          </div>

          <div className="border rounded-lg overflow-hidden mb-8">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 border-b">
                  <TableHead>Item / Description</TableHead>
                  <TableHead className="text-right">Weight (g)</TableHead>
                  <TableHead className="text-right">Rate</TableHead>
                  <TableHead className="text-right">Making Chg.</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoice.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.item.name}</TableCell>
                    <TableCell className="text-right">{item.weight}</TableCell>
                    <TableCell className="text-right">₹{item.goldRate.toFixed(2)}</TableCell>
                    <TableCell className="text-right">₹{item.makingCharges.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-medium">₹{item.amount.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end border-t pt-4">
            <div className="w-64 space-y-2 text-right">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal:</span>
                <span>₹{subTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>GST (3%):</span>
                <span>₹{gstAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-xl pt-2 border-t">
                <span>Grand Total:</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
          
          <div className="mt-16 text-center text-sm text-muted-foreground">
            <p>Thank you for your business!</p>
            <p>This is a computer-generated invoice.</p>
          </div>
        </CardContent>
      </Card>
      {/* Script to enable print button to do window.print() */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            document.addEventListener('DOMContentLoaded', () => {
              const printBtns = document.querySelectorAll('button');
              printBtns.forEach(btn => {
                if (btn.innerText.includes('Print')) {
                  btn.onclick = () => window.print();
                }
              });
            });
          `,
        }}
      />
    </div>
  );
}
